// src/pages/MyWork.tsx
import { useState, useEffect, useRef } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import './MyWork.css';
import exercisesData from '../data/exercises.json';

const MyWork = () => {
  // Navigation & Locking state
  const [unlockedModuleIdx, setUnlockedModuleIdx] = useState(() => parseInt(localStorage.getItem('unlockedModuleIdx') || '0', 10));
  const [unlockedExerciseIdx, setUnlockedExerciseIdx] = useState(() => parseInt(localStorage.getItem('unlockedExerciseIdx') || '0', 10));

  const [selectedModuleIdx, setSelectedModuleIdx] = useState(() => parseInt(localStorage.getItem('unlockedModuleIdx') || '0', 10));
  const [selectedExerciseIdx, setSelectedExerciseIdx] = useState(() => parseInt(localStorage.getItem('unlockedExerciseIdx') || '0', 10));

  const currentExercise = exercisesData[selectedModuleIdx].exercises[selectedExerciseIdx];

  // Editor / run state
  const [code, setCode] = useState(currentExercise.starterCode);
  const [output, setOutput] = useState('Ready to run…');
  const [isRunning, setIsRunning] = useState(false);
  const [validationMsg, setValidationMsg] = useState('');
  const [showHint, setShowHint] = useState(false);

  // ✅ CORRETTO: pyodideRef è un useRef, non una promise
  const pyodideRef = useRef<any>(null);

  // Load Pyodide once
  useEffect(() => {
    const init = async () => {
      if ((window as any).loadPyodide && !pyodideRef.current) {
        try {
          pyodideRef.current = await (window as any).loadPyodide({
            indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.25.0/full/',
          });
        } catch (e) {
          console.error('Pyodide load error', e);
        }
      }
    };
    init();
  }, []);

  // Save progress
  useEffect(() => {
    localStorage.setItem('unlockedModuleIdx', unlockedModuleIdx.toString());
    localStorage.setItem('unlockedExerciseIdx', unlockedExerciseIdx.toString());
  }, [unlockedModuleIdx, unlockedExerciseIdx]);

  // Reset when exercise changes
  useEffect(() => {
    setCode(currentExercise.starterCode);
    setOutput('Ready to run…');
    setValidationMsg('');
    setShowHint(false);
  }, [selectedModuleIdx, selectedExerciseIdx]);

  const unlockNext = () => {
    const module = exercisesData[selectedModuleIdx];
    let nextModIdx = selectedModuleIdx;
    let nextExIdx = selectedExerciseIdx + 1;

    if (nextExIdx >= module.exercises.length) {
      nextModIdx += 1;
      nextExIdx = 0;
    }

    if (nextModIdx < exercisesData.length) {
      if (nextModIdx > unlockedModuleIdx || (nextModIdx === unlockedModuleIdx && nextExIdx > unlockedExerciseIdx)) {
        setUnlockedModuleIdx(nextModIdx);
        setUnlockedExerciseIdx(nextExIdx);
      }
    }
  };

  const runCode = async () => {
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
      // Run the user's code first
      await pyodideRef.current.runPythonAsync(code);

      if (currentExercise.testCode) {
        // Inject the captured stdout into Python scope, then run tests
        pyodideRef.current.globals.set('__captured_output__', captured.trim());
        await pyodideRef.current.runPythonAsync(currentExercise.testCode);
        setValidationMsg('✅ Correct!');
        unlockNext();
      } else {
        // No testCode: just mark as passed if something was printed
        if (captured.trim().length > 0) {
          setValidationMsg('✅ Correct!');
          unlockNext();
        } else {
          setValidationMsg('❌ Nothing was printed. Did you use print()?');
        }
      }
    } catch (e: any) {
      captured += '\n' + e.toString();
      setOutput(captured);

      if (e.name === "PythonError" && e.message.includes("AssertionError")) {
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
    const module = exercisesData[selectedModuleIdx];
    if (selectedExerciseIdx + 1 < module.exercises.length) {
      setSelectedExerciseIdx(selectedExerciseIdx + 1);
    } else if (selectedModuleIdx + 1 < exercisesData.length) {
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

  return (
    <div className="mywork-container">
      {/* Sidebar */}
      <aside className="sidebar glass-panel">
        {exercisesData.map((mod, mIdx) => (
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
                setValidationMsg(''); // Clear success so user can run again if they edit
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