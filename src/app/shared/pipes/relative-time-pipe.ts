import { Pipe, PipeTransform } from '@angular/core';
import { Timestamp } from '@angular/fire/firestore';

@Pipe({ name: 'relativeTime' })
export class RelativeTimePipe implements PipeTransform {
  transform(value: Timestamp | number | undefined): string {
    if (value == null) return '';
    const ms = typeof value === 'number' ? value : value.toMillis?.();
    if (typeof ms !== 'number' || Number.isNaN(ms)) return '';
    const diff = Date.now() - ms;
    // Future timestamps (clock skew) → treat as just now
    if (diff < 0) return 'just now';
    const min = Math.floor(diff / 60000);
    if (min < 1) return 'just now';
    if (min < 60) return `${min}m ago`;
    const hr = Math.floor(min / 60);
    if (hr < 24) return `${hr}h ago`;
    return `${Math.floor(hr / 24)}d ago`;
  }
}
