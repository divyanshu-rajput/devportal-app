import { RelativeTimePipe } from './relative-time-pipe';

describe('RelativeTimePipe', () => {
  const pipe = new RelativeTimePipe();

  it('returns empty for missing values', () => {
    expect(pipe.transform(undefined)).toBe('');
  });

  it('shows just now for recent times', () => {
    expect(pipe.transform(Date.now() - 10_000)).toBe('just now');
  });

  it('shows minutes ago', () => {
    expect(pipe.transform(Date.now() - 5 * 60_000)).toBe('5m ago');
  });
});
