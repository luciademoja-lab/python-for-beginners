// src/pages/MyWork.tsx
import { useState, useEffect, useRef } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { api } from '../api/client';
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

interface Progress {
  unlockedModuleIdx: number;
  unlockedExerciseIdx: number;
  totalPoints: number;
}

// Minimal typing for the Pyodide runtime loaded from the CDN
interface Pyodide {
  runPythonAsync(code: string): Promise<unknown>;
  setStdout(opts: { batched: (msg: string) => void }): void;
  globals: { set(name: string, value: unknown): void };
}

type PyodideWindow = Window & {
  loadPyodide?: (opts: { indexURL: string }) => Promise<Pyodide>;
};

const MyWork = () => {
  // Server data
  const [modules, setModules] = useState<Module[] | null>(null);
  const [loadError, setLoadError] = useState('');

  // Navigation & locking state (loaded from the server)
  const [unlockedModuleIdx, setUnlockedModuleIdx] = useState(0);
  const [unlockedExerciseIdx, setUnlockedExerciseIdx] = useState(0);
  const [totalPoints, setTotalPoints] = useState(0);
  const [selectedModuleIdx, setSelectedModuleIdx] = useState(0);
  const [selectedExerciseIdx, setSelectedExerciseIdx] = useState(0);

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

  // Reset editor when exercise changes
  useEffect(() => {
    if (!currentExercise) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional editor reset on exercise change
    setCode(currentExercise.starterCode);
    setOutput('Ready to run…');
    setValidationMsg('');
    setShowHint(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedModuleIdx, selectedExerciseIdx, modules]);

  const reportCompletion = async () => {
    try {
      const resp = await api.post<Progress & { pointsAwarded: number }>(
        '/api/progress/complete',
        { moduleIdx: selectedModuleIdx, exerciseIdx: selectedExerciseIdx },
      );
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

    try {
      await pyodideRef.current.runPythonAsync(code);

      if (currentExercise.testCode) {
        pyodideRef.current.globals.set('__captured_output__', captured.trim());
        await pyodideRef.current.runPythonAsync(currentExercise.testCode);
        setValidationMsg('✅ Correct!');
        await reportCompletion();
      } else {
        if (captured.trim().length > 0) {
          setValidationMsg('✅ Correct!');
          await reportCompletion();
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

  const isLocked = (mIdx: number, eIdx: number) => {
    return mIdx > unlockedModuleIdx || (mIdx === unlockedModuleIdx && eIdx > unlockedExerciseIdx);
  };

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

  return (
    <div className="mywork-container">
      {/* Sidebar */}
      <aside className="sidebar glass-panel">
        <div style={{ padding: '0.5rem 0', fontWeight: 600 }}>⭐ {totalPoints} pts</div>
        {modules.map((mod, mIdx) => (
          <div key={mIdx} className="module">
            <h4>{mod.moduleTitle}</h4>
            <ul>
              {mod.exercises.map((ex, eIdx) => {
                const locked = isLocked(mIdx, eIdx);
                const completed = isCompleted(mIdx, eIdx);
                const active = mIdx === selectedModuleIdx && eIdx === selectedExerciseIdx;
                let className = '';
                if (active) className = 'active';
                if (locked) className += ' locked';
                if (completed) className += ' completed';

                return (
                  <li
                    key={eIdx}
                    className={className.trim()}
                    onClick={() => {
                      if (!locked) {
                        setSelectedModuleIdx(mIdx);
                        setSelectedExerciseIdx(eIdx);
                      }
                    }}
                  >
                    {completed && <span style={{ marginRight: '0.5rem' }}>✅</span>}
                    {locked && <span style={{ marginRight: '0.5rem' }}>🔒</span>}
                    {(!locked && !completed) && <span style={{ marginRight: '0.5rem' }}>⏳</span>}
                    {ex.title}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </aside>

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
