import { describe, expect, test } from 'bun:test';
import { clamp, composeRefs, resolvePeek } from '../src/util';

describe('clamp', () => {
  test('keeps values inside the range', () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-1, 0, 10)).toBe(0);
    expect(clamp(11, 0, 10)).toBe(10);
  });
});

describe('resolvePeek', () => {
  test('treats numbers as px', () => {
    expect(resolvePeek(64, 400)).toBe(64);
  });

  test('parses px strings', () => {
    expect(resolvePeek('64px', 400)).toBe(64);
  });

  test('parses percentages of the content height', () => {
    expect(resolvePeek('25%', 400)).toBe(100);
  });

  test('never returns negative values', () => {
    expect(resolvePeek(-10, 400)).toBe(0);
    expect(resolvePeek('-10%', 400)).toBe(0);
  });

  test('falls back to 0 for missing or invalid input', () => {
    expect(resolvePeek(undefined, 400)).toBe(0);
    expect(resolvePeek('nope', 400)).toBe(0);
  });
});

describe('composeRefs', () => {
  test('forwards the node to every ref', () => {
    const calls: unknown[] = [];
    const objectRef = { current: null as unknown };
    const callbackRef = (node: unknown) => {
      calls.push(node);
    };
    const node = { tag: 'div' };

    composeRefs(callbackRef, objectRef, undefined)(node);

    expect(calls).toEqual([node]);
    expect(objectRef.current).toBe(node);
  });
});
