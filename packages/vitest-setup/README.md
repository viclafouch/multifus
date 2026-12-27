# @multifus/vitest-setup

What the test setups of the desktop application and the website share.

`failOnConsole()` fails a test that writes to `console.error` or `console.warn`,
such as a React warning. A test that expects the line mocks the method:

```ts
vi.spyOn(console, 'error').mockImplementation(ignore)
```
