import { H3, handleCors } from 'h3';
import { destr } from 'destr';
import { isDev } from './util/logger.ts';

/**
 * App instance. Routes are registered on it by the modules in ./routes
 *
 * It lives in its own module (instead of app.ts) so route modules can import it
 * without creating an import cycle with the entrypoint, which loads them.
 */
export const router = new H3({
  debug: isDev,
  /**
   * Unhandled errors return an empty 500 (keeping the CORS headers already set),
   * while HTTP errors such as 404 keep h3's default JSON response.
   */
  onError: (error, event) => error.unhandled
    ? new Response(null, { status: 500, headers: event.res.headers })
    : undefined
});

router.use((event) => {
  const corsResponse = handleCors(event, {
    origin: isDev || Boolean(process.env.ALLOW_ALL_CORS) ? '*' : destr(process.env.CORS_ORIGINS),
    methods: '*',
    allowHeaders: '*',
    credentials: false,
    maxAge: false
  });

  if (corsResponse !== false) {
    return corsResponse;
  }
});
