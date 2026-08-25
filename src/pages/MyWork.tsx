// src/pages/MyWork.tsx
import { useState, useEffect, useRef } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { api } from '../api/client';
import { useEntitlements } from '../context/EntitlementsContext';
import { accessSummary, mayOpenModule } from '../data/access';
import { BookWallModal } from '../components/BookWall';
import './MyWork.css';

interface Exercise {
  title: string;
  description: string;
  starterCode: string;
  hint: string;
  testCode: string;
}

interface Module {
  moduleTitle: string;
  moduleDesc: string;
  exercises: Exercise[];
}

interface Completion {
  moduleIdx: number;
  exerciseIdx: number;
  points: number;
  completedAt: string;
  /** What the reader wrote. Null for work finished before we kept it. */
  code: string | null;
}

interface Progress {
  unlockedModuleIdx: number;
  unlockedExerciseIdx: number;
  totalPoints: number;
  completions?: Completion[];
}

/** Key for the saved-solutions map: one entry per exercise. */
const slot = (mIdx: number, eIdx: number) => `${mIdx}:${eIdx}`;

/** A Python dict handed back across the JS bridge. */
interface PyNamespace {
  set(name: string, value: unknown): void;
  destroy(): void;
}

// Minimal typing for the Pyodide runtime loaded from the CDN
interface Pyodide {
  runPythonAsync(code: string, options?: { globals?: PyNamespace }): Promise<unknown>;
  setStdout(opts: { batched: (msg: string) => void }): void;
  toPy(obj: unknown): PyNamespace;
  globals: { set(name: string, value: unknown): void };
}

type PyodideWindow = Window & {
  loadPyodide?: (opts: { indexURL: string }) => Promise<Pyodide>;
};

const MyWork = () => {
  // What this reader is entitled to. The API refuses anything they aren't —
  // this only decides which padlock to draw and what the modal says.
  const { entitlements } = useEntitlements();
  // The module whose padlock was clicked, so the modal can name it.
  const [wallModule, setWallModule] = useState<string | null>(null);

  // Server data
  const [modules, setModules] = useState<Module[] | null>(null);
  const [loadError, setLoadError] = useState('');

  // Navigation & locking state (loaded from the server)
  const [unlockedModuleIdx, setUnlockedModuleIdx] = useState(0);
  const [unlockedExerciseIdx, setUnlockedExerciseIdx] = useState(0);
  const [totalPoints, setTotalPoints] = useState(0);
  const [selectedModuleIdx, setSelectedModuleIdx] = useState(0);
  const [selectedExerciseIdx, setSelectedExerciseIdx] = useState(0);
  // Solutions already saved on the server, so reopening a finished exercise
  // shows the reader's own work rather than an empty starter file.
  const [savedCode, setSavedCode] = useState<Record<string, string>>({});

  // Editor / run state
  const [code, setCode] = useState('');
  const [output, setOutput] = useState('Ready to run…');
  const [isRunning, setIsRunning] = useState(false);
  const [validationMsg, setValidationMsg] = useState('');
  const [showHint, setShowHint] = useState(false);

  const pyodideRef = useRef<Pyodide | null>(null);

  const currentExercise = modules?.[selectedModuleIdx]?.exercises[selectedExerciseIdx];

  // Load exercises + progress from the API
  useEffect(() => {
    const load = async () => {
      try {
        const [mods, progress] = await Promise.all([
          api.get<Module[]>('/api/exercises'),
          api.get<Progress>('/api/progress'),
        ]);
        setModules(mods);
        setSavedCode(
          Object.fromEntries(
            (progress.completions ?? [])
              .filter((c) => c.code)
              .map((c) => [slot(c.moduleIdx, c.exerciseIdx), c.code as string]),
          ),
        );
        setUnlockedModuleIdx(progress.unlockedModuleIdx);
        setUnlockedExerciseIdx(progress.unlockedExerciseIdx);
        setTotalPoints(progress.totalPoints);
        setSelectedModuleIdx(progress.unlockedModuleIdx);
        setSelectedExerciseIdx(progress.unlockedExerciseIdx);
      } catch {
        setLoadError('Could not load your exercises. Please try again.');
      }
    };
    load();
  }, []);

  // Load Pyodide once
  useEffect(() => {
    const init = async () => {
      const w = window as PyodideWindow;
      if (w.loadPyodide && !pyodideRef.current) {
        try {
          pyodideRef.current = await w.loadPyodide({
            indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.25.0/full/',
          });
        } catch (e) {
          console.error('Pyodide load error', e);
        }
      }
    };
    init();
  }, []);

  // Progress and entitlements are saved separately, so a reader's saved place
  // can sit past their wall — someone who read on a full account and later
  // dropped to a trial would land on an exercise the server won't accept.
  // Pull them back to the last module they may actually open.
  useEffect(() => {
    const max = entitlements?.maxModuleIdx;
    if (max === null || max === undefined || max < 0) return;
    if (selectedModuleIdx > max) {
      // Entitlements arrive after the first render, so this correction cannot
      // be made during it.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSelectedModuleIdx(max);
      setSelectedExerciseIdx(0);
    }
  }, [entitlements, selectedModuleIdx]);

  // Reset editor when exercise changes
  useEffect(() => {
    if (!currentExercise) return;
    // Their own solution if they've solved this one, otherwise the starter.
    const saved = savedCode[slot(selectedModuleIdx, selectedExerciseIdx)];
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional editor reset on exercise change
    setCode(saved ?? currentExercise.starterCode);
    setOutput('Ready to run…');
    setValidationMsg('');
    setShowHint(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedModuleIdx, selectedExerciseIdx, modules]);

  const reportCompletion = async (solution: string) => {
    try {
      const resp = await api.post<Progress & { pointsAwarded: number }>(
        '/api/progress/complete',
        { moduleIdx: selectedModuleIdx, exerciseIdx: selectedExerciseIdx, code: solution },
      );
      setSavedCode((current) => ({
        ...current,
        [slot(selectedModuleIdx, selectedExerciseIdx)]: solution,
      }));
      setUnlockedModuleIdx(resp.unlockedModuleIdx);
      setUnlockedExerciseIdx(resp.unlockedExerciseIdx);
      setTotalPoints(resp.totalPoints);
    } catch (e) {
      console.error('Failed to save progress', e);
    }
  };

  const runCode = async () => {
    if (!currentExercise) return;
    if (!pyodideRef.current) {
      setOutput('Initializing Python environment… Please wait.');
      return;
    }
    setIsRunning(true);
    let captured = '';
    pyodideRef.current.setStdout({
      batched: (msg: string) => {
        captured += msg + '\n';
        setOutput(captured);
      },
    });

    // ⚠️ A fresh namespace for every single run. Pyodide keeps one interpreter
    // for the whole page, so without this the variables from the last attempt
    // — and from every earlier exercise — are still defined. A reader could
    // comment out their answer, press Run, and the check would pass on the
    // leftover from a minute ago. That is exactly what happened.
    const ns = pyodideRef.current.toPy({});

    try {
      await pyodideRef.current.runPythonAsync(code, { globals: ns });

      if (currentExercise.testCode) {
        // Into the same namespace the code just ran in, so `globals()` inside
        // the check sees the reader's variables and nothing else.
        ns.set('__captured_output__', captured.trim());
        await pyodideRef.current.runPythonAsync(currentExercise.testCode, { globals: ns });
        setValidationMsg('✅ Correct!');
        await reportCompletion(code);
      } else {
        if (captured.trim().length > 0) {
          setValidationMsg('✅ Correct!');
          await reportCompletion(code);
        } else {
          setValidationMsg('❌ Nothing was printed. Did you use print()?');
        }
      }
    } catch (err) {
      const e = err instanceof Error ? err : new Error(String(err));
      captured += '\n' + e.toString();
      setOutput(captured);

      if (e.name === 'PythonError' && e.message.includes('AssertionError')) {
        const lines = e.message.split('\n');
        const assertLine = lines.find((l: string) => l.includes('AssertionError:'));
        setValidationMsg(`❌ Incorrect. ${assertLine ? assertLine.replace('AssertionError:', '').trim() : 'Test failed.'}`);
      } else {
        setValidationMsg('❌ Error occurred while running your code.');
      }
    } finally {
      // The namespace lives on the Python side of the bridge; without this it
      // leaks memory on every run, and 97 exercises is a lot of runs.
      ns.destroy();
      setIsRunning(false);
    }
  };

  const moveToNext = () => {
    if (!modules) return;
    const module = modules[selectedModuleIdx];
    if (selectedExerciseIdx + 1 < module.exercises.length) {
      setSelectedExerciseIdx(selectedExerciseIdx + 1);
    } else if (selectedModuleIdx + 1 < modules.length) {
      setSelectedModuleIdx(selectedModuleIdx + 1);
      setSelectedExerciseIdx(0);
    }
  };

  /**
   * Locked because they haven't got there yet — the original padlock. Earned
   * by working through the course, and nothing to do with what they paid.
   */
  const isLocked = (mIdx: number, eIdx: number) => {
    return mIdx > unlockedModuleIdx || (mIdx === unlockedModuleIdx && eIdx > unlockedExerciseIdx);
  };

  /**
   * Locked because it isn't part of a trial. A different padlock and a
   * different answer: this one has a way out, and the way out is the book.
   */
  const isBeyondPlan = (mIdx: number) => !mayOpenModule(entitlements, mIdx);

  const isCompleted = (mIdx: number, eIdx: number) => {
    return mIdx < unlockedModuleIdx || (mIdx === unlockedModuleIdx && eIdx < unlockedExerciseIdx);
  };

  const isSuccess = validationMsg.includes('✅');

  if (loadError) {
    return (
      <div className="mywork-container">
        <div className="glass-panel" style={{ padding: '2rem', margin: '2rem auto' }}>
          <p>{loadError}</p>
        </div>
      </div>
    );
  }

  if (!modules || !currentExercise) {
    return (
      <div className="mywork-container">
        <div className="glass-panel" style={{ padding: '2rem', margin: '2rem auto' }}>
          <p>Loading your exercises…</p>
        </div>
      </div>
    );
  }

  // Trial over, or account switched off: there is no editor to show, only the
  // way back in. The server already refuses to run or record anything here.
  if (entitlements?.exercisesLocked) {
    return (
      <div className="mywork-locked">
        <div className="glass-panel mywork-locked-card">
          <h2>{entitlements.isActive ? 'Your free trial has ended' : 'Your account is paused'}</h2>
          {entitlements.isActive ? (
            <>
              <p>
                Thirty days go quickly. Everything you finished is still saved — the book
                picks up exactly where you stopped, with all 97 exercises and a free 1:1
                session with me.
              </p>
              <button className="btn-primary" onClick={() => setWallModule('')}>
                Unlock the full course
              </button>
            </>
          ) : (
            <p>
              Get in touch from the <a href="/messages">Messages</a> page and we'll sort it out.
            </p>
          )}
        </div>
        {wallModule !== null && <BookWallModal onClose={() => setWallModule(null)} />}
      </div>
    );
  }

  return (
    <div className="mywork-container">
      {/* Sidebar */}
      <aside className="sidebar glass-panel">
        <div style={{ padding: '0.5rem 0', fontWeight: 600 }}>⭐ {totalPoints} pts</div>

        {/* Trial readers see the whole course, not a four-module one. Knowing
            what's behind the padlock is the reason to buy the book. */}
        {entitlements && !entitlements.hasBook && (
          <button className="mywork-trial-banner" onClick={() => setWallModule('')}>
            <strong>{accessSummary(entitlements)}</strong>
            <small>
              {entitlements.awaitingActivation
                ? 'Modules 1–4 while we check your order'
                : 'Tap to unlock all 97 exercises'}
            </small>
          </button>
        )}

        {modules.map((mod, mIdx) => {
          const beyondPlan = isBeyondPlan(mIdx);
          return (
            <div key={mIdx} className={`module${beyondPlan ? ' module-beyond-plan' : ''}`}>
              <h4>
                {mod.moduleTitle}
                {beyondPlan && <span className="module-plan-tag">📕 book</span>}
              </h4>
              <ul>
                {mod.exercises.map((ex, eIdx) => {
                  const locked = isLocked(mIdx, eIdx);
                  const completed = isCompleted(mIdx, eIdx);
                  const active = mIdx === selectedModuleIdx && eIdx === selectedExerciseIdx;
                  let className = '';
                  if (active) className = 'active';
                  if (locked || beyondPlan) className += ' locked';
                  if (completed) className += ' completed';

                  return (
                    <li
                      key={eIdx}
                      className={className.trim()}
                      onClick={() => {
                        // A padlock that explains itself. Clicking one the book
                        // would open says so; clicking one they simply haven't
                        // reached yet stays silent, as it always did.
                        if (beyondPlan) {
                          setWallModule(mod.moduleTitle);
                        } else if (!locked) {
                          setSelectedModuleIdx(mIdx);
                          setSelectedExerciseIdx(eIdx);
                        }
                      }}
                    >
                      {completed && <span style={{ marginRight: '0.5rem' }}>✅</span>}
                      {beyondPlan && <span style={{ marginRight: '0.5rem' }}>📕</span>}
                      {locked && !beyondPlan && <span style={{ marginRight: '0.5rem' }}>🔒</span>}
                      {!locked && !completed && !beyondPlan && (
                        <span style={{ marginRight: '0.5rem' }}>⏳</span>
                      )}
                      {ex.title}
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </aside>

      {wallModule !== null && (
        <BookWallModal
          moduleTitle={wallModule || undefined}
          onClose={() => setWallModule(null)}
        />
      )}

      {/* Main content */}
      <section className="work-content">
        <div className="problem-section glass-panel">
          <h2>{currentExercise.title}</h2>
          <p>{currentExercise.description}</p>
          <button
            className="btn-secondary"
            onClick={() => setShowHint(!showHint)}
          >
            {showHint ? 'Hide Hint' : 'Show Hint'}
          </button>
          {showHint && (
            <div className="hint-box">
              <p><strong>Hint:</strong> {currentExercise.hint}</p>
            </div>
          )}
        </div>

        <div className="editor-section glass-panel">
          <div className="editor-header">
            <h3>Code Editor</h3>
            <div className="editor-actions">
              {/* Only offered once there's something to undo. Reopening a
                  finished exercise brings back your own solution, and this is
                  the way back to a blank page if you'd rather try again. */}
              {code !== currentExercise.starterCode && (
                <button
                  className="btn-secondary reset-btn"
                  onClick={() => {
                    setCode(currentExercise.starterCode);
                    setOutput('Ready to run…');
                    setValidationMsg('');
                  }}
                >
                  Start over
                </button>
              )}
              {isSuccess ? (
                <button className="btn-primary run-btn" onClick={moveToNext}>
                  Next Exercise
                </button>
              ) : (
                <button
                  className="btn-primary run-btn"
                  onClick={runCode}
                  disabled={isRunning}
                >
                  {isRunning ? 'Running…' : 'Run Code'}
                </button>
              )}
            </div>
          </div>
          <div className="editor-wrapper">
            <CodeMirror
              value={code}
              height="400px"
              theme="dark"
              extensions={[python()]}
              onChange={(v) => {
                setCode(v);
                setValidationMsg('');
              }}
            />
          </div>
          <div className="output-section">
            <h4>Output Console</h4>
            <pre className="console-output">{output}</pre>
            {validationMsg && (
              <div
                className={
                  isSuccess
                    ? 'validation-message success'
                    : 'validation-message failure'
                }
              >
                <p>{validationMsg}</p>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default MyWork;
