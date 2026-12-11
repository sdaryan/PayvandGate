# PayvandGate · Contributing · مشارکت

Fork the repository, create a topic branch, and open a pull request. Do not push to the upstream default branch. Add a failing unit or mock-response test before changing business behavior. Ask maintainers to review before removing a route or helper. Keep both READMEs in sync; do not use real ERP data, URLs or tokens in issues, logs, screenshots or fixtures.

From `proxy/`, use Node 20 and pnpm 9.5.0:

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm test
```

The Java check compiles the helper and runs a query-decoding regression test. From the root with JDK 24:

```sh
classes=$(mktemp -d)
javac -d "$classes" rsa/src/Main.java rsa/src/*/*.java rsa/test/*.java
java -cp "$classes" QueryUtilsTest
```

Describe before/after behavior, the tests run and any checks you could not run. Include compatibility notes for header forwarding, session changes and environment variables. Use Conventional Commits: `fix:` for patches, `feat:` for minor additions, and `!` or a `BREAKING CHANGE:` footer for major changes. Maintainers review the changelog and tag SemVer releases manually; CI does not publish or deploy. Contributions are under [MIT](LICENSE).

برای تغییر رفتار ابتدا تست بنویسید، سپس در یک شاخهٔ جدا تغییر دهید و درخواست ادغام بفرستید. مسیر یا ماژول قدیمی را بدون بررسی نگهدارنده حذف نکنید. هر دو راهنما را به‌روز کنید، نتیجهٔ تست‌ها را بنویسید و هیچ دادهٔ واقعی راهکاران را به مخزن نیفزایید. انتشار نسخه پس از بررسی انسانی انجام می‌شود.
