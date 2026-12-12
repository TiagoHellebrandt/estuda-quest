import { setupServer } from 'msw/node';

import { handlers } from './msw';

// Servidor MSW do Jest. O do app (msw/native) entra na F03-T05.
export const server = setupServer(...handlers);
