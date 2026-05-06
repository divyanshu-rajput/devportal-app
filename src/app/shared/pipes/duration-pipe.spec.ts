import { DurationPipe } from './duration-pipe';

describe('DurationPipe', () => {
  const pipe = new DurationPipe();

  it('formats seconds under a minute', () => {
    expect(pipe.transform(45)).toBe('45s');
  });

  it('formats minutes and seconds', () => {
    expect(pipe.transform(125)).toBe('2m 5s');
  });

  it('handles empty values', () => {
    expect(pipe.transform(null)).toBe('—');
    expect(pipe.transform(undefined)).toBe('—');
  });
});
