// The site shares the tokens of the app (apps/web) but has a single, light theme: the app's dark rules are dropped.
module.exports = () => ({
  postcssPlugin: "light-only",
  OnceExit(root) {
    root.walkAtRules("media", (rule) => {
      if (/prefers-color-scheme:\s*dark/.test(rule.params)) rule.remove();
    });
  },
});
module.exports.postcss = true;
