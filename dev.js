// Runs backend (:5000) and frontend (:5173) together for development: `npm run dev`
const { spawn } = require('child_process');
const path = require('path');

const run = (name, dir, color) => {
  const p = spawn('npm run dev', { cwd: path.join(__dirname, dir), shell: true });
  const tag = `\x1b[${color}m[${name}]\x1b[0m `;
  const out = d => process.stdout.write(String(d).split('\n').filter(Boolean).map(l => tag + l).join('\n') + '\n');
  p.stdout.on('data', out);
  p.stderr.on('data', out);
  p.on('exit', code => { console.log(tag + 'exited with code ' + code); process.exit(code || 0); });
  return p;
};

const procs = [run('backend', 'backend', 36), run('frontend', 'frontend', 35)];
const stop = () => { procs.forEach(p => p.kill()); process.exit(0); };
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
