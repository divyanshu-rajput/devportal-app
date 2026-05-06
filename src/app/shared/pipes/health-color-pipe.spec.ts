import { HealthColorPipe } from './health-color-pipe';

describe('HealthColorPipe', () => {
  const pipe = new HealthColorPipe();

  it('maps known statuses', () => {
    expect(pipe.transform('healthy')).toBe('#4CAF50');
    expect(pipe.transform('degraded')).toBe('#FF9800');
    expect(pipe.transform('critical')).toBe('#F44336');
  });

  it('falls back for unknown', () => {
    expect(pipe.transform('unknown')).toBe('#9E9E9E');
  });
});
