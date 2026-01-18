import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { Layout } from "@/components/Layout";
import Home from "@/pages/Home";
import Login from "@/pages/Login";
import Plugins from "@/pages/Plugins";
import PluginDetail from "@/pages/PluginDetail";
import Feedback from "@/pages/Feedback";
import Admin from "@/pages/Admin";
import Account from "@/pages/Account";
import NotFound from "@/pages/not-found";
import StaticPage from "@/pages/StaticPage";

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/login" component={Login} />
        <Route path="/plugins" component={Plugins} />
        <Route path="/plugins/:slug" component={PluginDetail} />
        <Route path="/feedback" component={Feedback} />
        <Route path="/admin" component={Admin} />
        <Route path="/account" component={Account} />
        
        {/* Static Pages */}
        <Route path="/docs">
          <StaticPage title="Documentation">
            {"Welcome to the BetterPlugins Documentation. Here you will find guides on how to install and use our plugins.\n\n1. Installation\nDownload the JAR file and place it in your server's 'plugins' folder.\n\n2. Configuration\nMost plugins generate a config.yml file on first run. Edit this to customize settings.\n\n3. Support\nIf you need help, please join our Discord server."}
          </StaticPage>
        </Route>
        <Route path="/api">
          <StaticPage title="API Reference">
            {"Our API allows developers to hook into BetterPlugins functionality.\n\nEndpoint: GET /api/plugins\nReturns a list of all published plugins.\n\nEndpoint: GET /api/plugins/:slug\nReturns details for a specific plugin."}
          </StaticPage>
        </Route>
        <Route path="/guidelines">
          <StaticPage title="Community Guidelines">
            {"Be respectful to other members. No malicious code submission. Follow Mojang's EULA at all times."}
          </StaticPage>
        </Route>
        <Route path="/privacy">
          <StaticPage title="Privacy Policy">
            {"We only store your Google email and name for authentication purposes. We do not share your data with third parties."}
          </StaticPage>
        </Route>
        <Route path="/terms">
          <StaticPage title="Terms of Service">
            {"By using BetterPlugins Hub, you agree to follow our community guidelines and respect copyright laws for all plugins."}
          </StaticPage>
        </Route>
        <Route path="/changelog">
          <StaticPage title="Changelog">
            {"v1.1.0 - Added static pages and enhanced background animations.\nv1.0.0 - Initial launch with plugin directory and admin dashboard."}
          </StaticPage>
        </Route>

        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router />
      <Toaster />
    </QueryClientProvider>
  );
}

export default App;
