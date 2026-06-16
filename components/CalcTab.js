'use client';

import { useState } from 'react';

function apply(a, b, op) {
  switch (op) {
    case '+': return a + b;
    case '-': return a - b;
    case '×': return a * b;
    case '÷': return b === 0 ? 0 : a / b;
    default: return b;
  }
}

function trim(n) {
  if (!Number.isFinite(n)) return '0';
  const s = String(n);
  if (s.includes('e')) return n.toPrecision(8).replace(/\.?0+$/, '');
  if (s.length > 12) return Number(n.toFixed(8)).toString();
  return s;
}

export default function CalcTab() {
  const [display, setDisplay] = useState('0');
  const [acc, setAcc] = useState(null);
  const [op, setOp] = useState(null);
  const [fresh, setFresh] = useState(true);

  function inputDigit(d) {
    if (fresh) {
      setDisplay(d);
      setFresh(false);
    } else {
      setDisplay(display === '0' ? d : display + d);
    }
  }

  function inputDot() {
    if (fresh) {
      setDisplay('0.');
      setFresh(false);
      return;
    }
    if (!display.includes('.')) setDisplay(display + '.');
  }

  function inputOp(next) {
    const current = parseFloat(display);
    if (acc == null) {
      setAcc(current);
    } else if (op && !fresh) {
      const result = apply(acc, current, op);
      setAcc(result);
      setDisplay(trim(result));
    }
    setOp(next);
    setFresh(true);
  }

  function equals() {
    if (op == null || acc == null) return;
    const current = parseFloat(display);
    const result = apply(acc, current, op);
    setDisplay(trim(result));
    setAcc(null);
    setOp(null);
    setFresh(true);
  }

  function clear() {
    setDisplay('0');
    setAcc(null);
    setOp(null);
    setFresh(true);
  }

  function backspace() {
    if (fresh) return;
    if (display.length <= 1 || (display.length === 2 && display.startsWith('-'))) {
      setDisplay('0');
      setFresh(true);
      return;
    }
    setDisplay(display.slice(0, -1));
  }

  return (
    <div className="px-4 pt-4 flex flex-col gap-3">
      <div
        className="w-full text-right py-6 px-2 rounded-lg"
        style={{
          background: 'transparent',
          color: 'var(--text-primary)',
          fontWeight: 400,
          fontSize: '44px',
          lineHeight: 1,
          minHeight: '72px',
          overflowX: 'auto',
          whiteSpace: 'nowrap',
        }}
      >
        {display}
      </div>

      <div className="grid grid-cols-4 gap-2">
        <Key onClick={clear} variant="muted">AC</Key>
        <Key onClick={backspace} variant="muted">⌫</Key>
        <Key onClick={() => inputOp('÷')} variant="op" active={op === '÷' && fresh}>÷</Key>
        <Key onClick={() => inputOp('×')} variant="op" active={op === '×' && fresh}>×</Key>

        <Key onClick={() => inputDigit('7')}>7</Key>
        <Key onClick={() => inputDigit('8')}>8</Key>
        <Key onClick={() => inputDigit('9')}>9</Key>
        <Key onClick={() => inputOp('-')} variant="op" active={op === '-' && fresh}>−</Key>

        <Key onClick={() => inputDigit('4')}>4</Key>
        <Key onClick={() => inputDigit('5')}>5</Key>
        <Key onClick={() => inputDigit('6')}>6</Key>
        <Key onClick={() => inputOp('+')} variant="op" active={op === '+' && fresh}>+</Key>

        <Key onClick={() => inputDigit('1')}>1</Key>
        <Key onClick={() => inputDigit('2')}>2</Key>
        <Key onClick={() => inputDigit('3')}>3</Key>
        <Key onClick={equals} variant="op" rowSpan={2}>=</Key>

        <Key onClick={() => inputDigit('0')} colSpan={2}>0</Key>
        <Key onClick={inputDot}>.</Key>
      </div>
    </div>
  );
}

function Key({ children, onClick, variant, colSpan, rowSpan, active }) {
  const styles = {
    height: '60px',
    border: '1px solid var(--border)',
    borderRadius: '12px',
    fontSize: '20px',
    fontWeight: 500,
    background: 'transparent',
    color: 'var(--text-primary)',
  };
  if (variant === 'op') {
    styles.color = active ? '#fff' : 'var(--csu-green)';
    styles.background = active ? 'var(--csu-green)' : 'transparent';
    styles.borderColor = 'var(--csu-green)';
  }
  if (variant === 'muted') {
    styles.color = 'var(--text-muted)';
  }
  if (colSpan) styles.gridColumn = `span ${colSpan} / span ${colSpan}`;
  if (rowSpan) {
    styles.gridRow = `span ${rowSpan} / span ${rowSpan}`;
    styles.height = 'auto';
  }
  return (
    <button type="button" onClick={onClick} style={styles}>
      {children}
    </button>
  );
}
