# Lily Design System™: core

Edit the modules in `shared/`, never here: `build.js` compiles them from there. The list of modules is `exports` in `package.json`;
add one only when two helper packages of one framework use it, and only if everything it imports is in the list.
Spec: [spec/headless-improvements](../spec/headless-improvements/index.md).
