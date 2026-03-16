import type { Express, RequestHandler } from 'express';
import type { Compiler, Configuration } from 'webpack';

export const setupDev = async (app: Express, developmentMode: boolean): Promise<void> => {
  if (!developmentMode) {
    return;
  }

  // Load webpack pieces lazily so the production path does not pull them in.
  const webpackConfigPath = '../../webpack.config' as string;
  const [webpackDevModule, webpackModule, webpackConfigModule] = await Promise.all([
    import('webpack-dev-middleware'),
    import('webpack'),
    import(webpackConfigPath),
  ]);

  const webpackDev = (webpackDevModule.default ?? webpackDevModule) as unknown as (
    compiler: Compiler,
    options: { publicPath: string }
  ) => RequestHandler;
  const webpack = (webpackModule.default ?? webpackModule) as unknown as (config: Configuration) => Compiler;
  const webpackconfig = (webpackConfigModule.default ?? webpackConfigModule) as Configuration;
  const compiler = webpack(webpackconfig);

  app.use(
    webpackDev(compiler, {
      publicPath: '/',
    })
  );
};
