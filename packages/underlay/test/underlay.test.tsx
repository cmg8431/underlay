import { afterEach, describe, expect, test } from 'bun:test';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Underlay, useUnderlay } from '../src';

afterEach(cleanup);

function Scene(props: React.ComponentProps<typeof Underlay.Root>) {
  return (
    <Underlay.Root data-testid="root" {...props}>
      <Underlay.Content data-testid="content">beneath</Underlay.Content>
      <Underlay.Surface data-testid="surface">
        <Underlay.Scan data-testid="scan" />
        <Underlay.Trigger data-testid="trigger">toggle</Underlay.Trigger>
        <Underlay.Handle data-testid="handle" aria-label="drag handle" />
      </Underlay.Surface>
    </Underlay.Root>
  );
}

describe('Underlay parts', () => {
  test('render with part data attributes and closed state', () => {
    render(<Scene />);
    expect(screen.getByTestId('root').dataset.state).toBe('closed');
    expect(screen.getByTestId('surface').dataset.underlaySurface).toBe('');
    expect(screen.getByTestId('content').dataset.underlayContent).toBe('');
    expect(screen.getByTestId('scan').dataset.underlayScan).toBe('');
    expect(screen.getByTestId('handle').dataset.underlayHandle).toBe('');
  });

  test('throw a helpful error outside Root', () => {
    expect(() => render(<Underlay.Trigger>x</Underlay.Trigger>)).toThrow(
      /must be used within `Underlay.Root`/,
    );
  });

  test('respects defaultOpen', () => {
    render(<Scene defaultOpen />);
    expect(screen.getByTestId('root').dataset.state).toBe('open');
  });
});

describe('Trigger', () => {
  test('toggles the open state', () => {
    render(<Scene />);
    const trigger = screen.getByTestId('trigger');
    fireEvent.click(trigger);
    expect(screen.getByTestId('root').dataset.state).toBe('open');
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    fireEvent.click(trigger);
    expect(screen.getByTestId('root').dataset.state).toBe('closed');
  });

  test('reports changes through onOpenChange when controlled', () => {
    const seen: boolean[] = [];
    render(<Scene open={false} onOpenChange={(next) => seen.push(next)} />);
    fireEvent.click(screen.getByTestId('trigger'));
    expect(seen).toEqual([true]);
    // Controlled: the parent did not update the prop, so state stays closed.
    expect(screen.getByTestId('root').dataset.state).toBe('closed');
  });

  test('asChild merges trigger behavior onto the child element', () => {
    render(
      <Underlay.Root data-testid="root">
        <Underlay.Content>beneath</Underlay.Content>
        <Underlay.Surface>
          <Underlay.Trigger asChild>
            <a href="#next" data-testid="link">
              continue
            </a>
          </Underlay.Trigger>
        </Underlay.Surface>
      </Underlay.Root>,
    );
    const link = screen.getByTestId('link');
    expect(link.tagName).toBe('A');
    expect(link.dataset.underlayTrigger).toBe('');
    fireEvent.click(link);
    expect(screen.getByTestId('root').dataset.state).toBe('open');
  });
});

describe('dismissal', () => {
  test('Escape closes an open underlay', () => {
    render(<Scene defaultOpen />);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.getByTestId('root').dataset.state).toBe('closed');
  });

  test('Escape is ignored when dismissible is false', () => {
    render(<Scene defaultOpen dismissible={false} />);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.getByTestId('root').dataset.state).toBe('open');
  });
});

describe('useUnderlay', () => {
  function Probe() {
    const { open, progress, scanning, dragging } = useUnderlay();
    return (
      <output data-testid="probe">{JSON.stringify({ open, progress, scanning, dragging })}</output>
    );
  }

  test('exposes live state inside Root', () => {
    render(
      <Underlay.Root>
        <Underlay.Content>beneath</Underlay.Content>
        <Underlay.Surface>
          <Probe />
        </Underlay.Surface>
      </Underlay.Root>,
    );
    expect(JSON.parse(screen.getByTestId('probe').textContent ?? '')).toEqual({
      open: false,
      progress: 0,
      scanning: false,
      dragging: false,
    });
  });
});
