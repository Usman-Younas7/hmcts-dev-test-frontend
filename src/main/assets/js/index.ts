import '../scss/main.scss';
import { initTaskDateTimePicker } from './taskDateTimePicker';
import { initTaskStatusFilter } from './taskStatusFilter';

import { initAll } from 'govuk-frontend';

// Browser entry point for GOV.UK scripts and the small task page enhancements.
initAll();
initTaskDateTimePicker();
initTaskStatusFilter();
