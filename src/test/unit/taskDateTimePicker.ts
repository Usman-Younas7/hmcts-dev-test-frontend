import { parseTaskDateParts } from '../../main/assets/js/taskDateTimePicker';

describe('taskDateTimePicker helpers', () => {
  test('parses a valid manual date', () => {
    const parsedDate = parseTaskDateParts('27', '3', '2026');

    expect(parsedDate).not.toBeNull();
    expect(parsedDate?.getFullYear()).toBe(2026);
    expect(parsedDate?.getMonth()).toBe(2);
    expect(parsedDate?.getDate()).toBe(27);
  });

  test('returns null for an invalid manual date', () => {
    expect(parseTaskDateParts('31', '2', '2026')).toBeNull();
    expect(parseTaskDateParts('12', '10', '26')).toBeNull();
  });
});
