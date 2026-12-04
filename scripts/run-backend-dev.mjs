import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const interpreter = process.platform === 'win32' ? 'Scripts/python.exe' : 'bin/python';
const python = fileURLToPath(new URL('../backend/.venv/' + interpreter, import.meta.url));
const script = fileURLToPath(new URL('run-backend-dev.py', import.meta.url));
const child = spawn(python, [script], {stdio:'inherit', env:{...process.env, PYTHONUTF8:'1'}});
child.on('error', error => {
  console.error('Could not start the backend. Check the Python environment in backend/.venv.', error.message);
  process.exitCode = 1;
});
child.on('exit', code => { process.exitCode = code ?? 1; });
