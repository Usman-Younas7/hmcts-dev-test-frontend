import '../scss/main.scss';
import { initTaskDateTimePicker } from './taskDateTimePicker';
import { initTaskStatusFilter } from './taskStatusFilter';

import { initAll } from 'govuk-frontend';

initAll();
initTaskDateTimePicker();
initTaskStatusFilter();
