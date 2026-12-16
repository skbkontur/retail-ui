# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [1.6.1](https://git.skbkontur.ru/ui/kontur-ui/compare/@skbkontur/table@1.6.0...@skbkontur/table@1.6.1) (2026-12-16)

**Note:** Version bump only for package @skbkontur/table





# [1.6.0](https://git.skbkontur.ru/ui/kontur-ui/-/compare/@skbkontur/table@1.5.0...@skbkontur/table@1.6.0) (2026-12-10)

### Bug Fixes

* **Table:** find the filter button in the same iframe when restoring focus. ([6b571ab](https://git.skbkontur.ru/ui/kontur-ui/-/commit/6b571ab724a704da8c90795644b7fe846557330b))


# [1.5.0](/compare/@skbkontur/table@1.4.0...@skbkontur/table@1.5.0) (2026-12-07)


### Features

* **Table:** add empty cells around FilterResultRow d7f6709
* **Table:** add sticky offset to Header and Footer 3666610





# [1.4.0](/compare/@skbkontur/table@1.3.2...@skbkontur/table@1.4.0) (2026-11-30)


### Features

* Updated to Colors 4.0.





## [1.3.2](https://github.com/skbkontur/retail-ui/compare/@skbkontur/table@1.3.1...@skbkontur/table@1.3.2) (2026-11-26)


### Bug Fixes

* **Table:** end dividers where the last column text ends ([863ffb9](https://github.com/skbkontur/retail-ui/commit/863ffb9fc37e5ab7e0d7b9fbe4f15118dd293f7c))





## [1.3.1](https://github.com/skbkontur/retail-ui/compare/@skbkontur/table@1.3.0...@skbkontur/table@1.3.1) (2026-11-25)


### Bug Fixes

* **Table:** keep styles in browsers without @layer support ([c189f3c](https://github.com/skbkontur/retail-ui/commit/c189f3cc7089aa3f9d70c109369cf5f1358d1daa))





# [1.3.0](https://github.com/skbkontur/retail-ui/compare/@skbkontur/table@1.2.1...@skbkontur/table@1.3.0) (2026-11-10)


### Features

* **Table:** add rowPaddingLeft prop for rows ([13b74bf](https://github.com/skbkontur/retail-ui/commit/13b74bfff73ccecc6ac242f3e69026d419840435))





## [1.2.1](https://github.com/skbkontur/retail-ui/compare/@skbkontur/table@1.2.0...@skbkontur/table@1.2.1) (2026-11-10)


### Bug Fixes

* **Table:** draw row divider by border for nice zooming ([9f83f2b](https://github.com/skbkontur/retail-ui/commit/9f83f2b7741c67e380158055d036d9748b26e879))





# [1.2.0](https://github.com/skbkontur/retail-ui/compare/@skbkontur/table@1.1.1...@skbkontur/table@1.2.0) (2026-11-02)


### Features

* **Table:** uses `@skbkontur/colors` 3.0, same as react-ui 6.5 ([bab1cc9](https://github.com/skbkontur/retail-ui/commit/bab1cc9b7877ba9593ab215833e58602aeb9bee4))
* **Table:** rows on hover and press use solid Backless colors ([bab1cc9](https://github.com/skbkontur/retail-ui/commit/bab1cc9b7877ba9593ab215833e58602aeb9bee4))





## [1.1.1](/compare/@skbkontur/table@1.1.0...@skbkontur/table@1.1.1) (2026-10-13)

**Note:** Version bump only for package @skbkontur/table





# [1.1.0](/compare/@skbkontur/table@1.0.7...@skbkontur/table@1.1.0) (2026-10-09)


### Features

* **table:** add Table.EditableCell that reveals an editor on row hover or focus bd55054





## [1.0.7](/compare/@skbkontur/table@1.0.6...@skbkontur/table@1.0.7) (2026-10-09)


### Bug Fixes

* **table:** keep content-box sizing under a global border-box reset 9a68764





## [1.0.6](/compare/@skbkontur/table@1.0.5...@skbkontur/table@1.0.6) (2026-10-02)


### Bug Fixes

* **table:** draw the row focus ring with outline 3a5afac





## [1.0.5](/compare/@skbkontur/table@1.0.3...@skbkontur/table@1.0.5) (2026-09-29)

**Note:** Version bump only for package @skbkontur/table





## [1.0.4](/compare/@skbkontur/table@1.0.3...@skbkontur/table@1.0.4) (2026-07-07)


### Bug Fixes

* **Logotype:** deprecate konturLogo, update docs Logos → CdnLogo 4bc8889





## [1.0.3](/compare/@skbkontur/table@1.0.2...@skbkontur/table@1.0.3) (2026-07-01)


### Bug Fixes

* **table:** export public component prop types 7806e92
* **table:** fix focus test 9704039





## [1.0.2](/compare/@skbkontur/table@1.0.1...@skbkontur/table@1.0.2) (2026-06-23)


### Bug Fixes

* **table:** fix opacity shadow on non clickable row 4e2eba2





## [1.0.1](/compare/@skbkontur/table@1.0.0...@skbkontur/table@1.0.1) (2026-06-23)


### Bug Fixes

* **table:** avoid parent state update during render in dropdown filters ac185ab





# [1.0.0](/compare/@skbkontur/table@0.4.0...@skbkontur/table@0.5.0) (2026-06-23)


### Bug Fixes

* **table:** remove useless devDependencies from table a3b170a


### Features

* **table:** migrate CSS injection to Adopted Stylesheets 03f13bf





# [0.4.0](/compare/@skbkontur/table@0.3.9...@skbkontur/table@0.4.0) (2026-06-19)


### Bug Fixes

* **table:** hide bottom border on the last row a896d35
* **table:** round row focus ring to match cell border-radius cb62125


* feat(table)!: rename TableActionBar popup prop to overlay 490e64b


### Features

* **table:** add row virtualization support dd3f26f
* **table:** make onCheckboxClick optional on TableCheckboxCell 5210ca5


### BREAKING CHANGES

* TableActionBar popup prop is renamed to overlay; replace popup with overlay for the floating ActionBar mode.





## [0.3.9](/compare/@skbkontur/table@0.3.8...@skbkontur/table@0.3.9) (2026-06-19)


### Bug Fixes

* **table:** use checkbox padding theme for header compensation c88e98d





## [0.3.8](/compare/@skbkontur/table@0.3.7...@skbkontur/table@0.3.8) (2026-06-16)


### Bug Fixes

* **table:** improve accessibility 510f074





## [0.3.7](/compare/@skbkontur/table@0.3.6...@skbkontur/table@0.3.7) (2026-06-11)


### Bug Fixes

* **table:** Shift+click on checkbox selects row range df83f5b





## [0.3.6](/compare/@skbkontur/table@0.3.5...@skbkontur/table@0.3.6) (2026-06-10)

**Note:** Version bump only for package @skbkontur/table





## [0.3.5](/compare/@skbkontur/table@0.3.4...@skbkontur/table@0.3.5) (2026-06-08)


### Bug Fixes

* **table:** fix icons version 7f82383





## [0.3.4](/compare/@skbkontur/table@0.3.3...@skbkontur/table@0.3.4) (2026-06-04)


### Bug Fixes

* **table:** support leading icon cells f961433





# [0.3.3](/compare/@skbkontur/table@0.3.2...@skbkontur/table@0.3.3) (2026-06-04)


### Bug Fixes

* **table:** use monospace numbers by default, update typography 1.0 703d87d





## [0.3.2](/compare/@skbkontur/table@0.3.1...@skbkontur/table@0.3.2) (2026-06-04)


### Bug Fixes

* **table:** forward all cell props in TableCheckboxCell and TableHeaderCheckboxCell 346e0fe





## [0.3.1](/compare/@skbkontur/table@0.3.0...@skbkontur/table@0.3.1) (2026-06-04)

**Note:** Version bump only for package @skbkontur/table





# [0.3.0](/compare/@skbkontur/table@0.2.8...@skbkontur/table@0.3.0) (2026-06-02)


### Features

* **table:** align dividers with column text and skip them under utility cells de15bbd





## [0.2.8](/compare/@skbkontur/table@0.2.7...@skbkontur/table@0.2.8) (2026-05-13)


### Bug Fixes

* **table:** fix tableRowShadowCheckedActive color 5d18e2b





## [0.2.7](/compare/@skbkontur/table@0.2.6...@skbkontur/table@0.2.7) (2026-05-08)


### Bug Fixes

* update react & @skbkontur/react-ui peerDependency 21fad11





## [0.2.6](/compare/@skbkontur/table@0.2.5...@skbkontur/table@0.2.6) (2026-05-06)


### Bug Fixes

* **table:** respect explicit size in filter item 87e77c7





## [0.2.5](/compare/@skbkontur/table@0.2.4...@skbkontur/table@0.2.5) (2026-05-06)


### Bug Fixes

* **table:** align sort icon weights c7a8715





## [0.2.4](/compare/@skbkontur/table@0.2.3...@skbkontur/table@0.2.4) (2026-05-06)


### Bug Fixes

* **table:** support disabling filter search 37327bc





## [0.2.3](/compare/@skbkontur/table@0.2.2...@skbkontur/table@0.2.3) (2026-05-06)


### Bug Fixes

* **table:** dark theme sticky background color b613518





## [0.2.2](/compare/@skbkontur/table@0.2.1...@skbkontur/table@0.2.2) (2026-04-20)


### Bug Fixes

* remove html attrs 4f618c5
* **table:** handle CommonWrapper rest props in cells c38d5e4





## [0.2.1](/compare/@skbkontur/table@0.2.0...@skbkontur/table@0.2.1) (2026-04-06)


### Bug Fixes

* **table:** render bottomBorder reliably in Safari bc370d2





# [0.2.0](/compare/@skbkontur/table@0.1.12...@skbkontur/table@0.2.0) (2026-03-31)


### Features

* **table:** use actual BasicTheme from react-ui@5.1+ ([ba5b590](https://git.skbkontur.ru/ui/ui-parking-2/-/commit/ba5b590))


### BREAKING CHANGES

* add explicit types ([a95c75d](https://git.skbkontur.ru/ui/ui-parking-2/-/commit/a95c75d))
* adopt react-ui v6 changes ([6521a68](https://git.skbkontur.ru/ui/ui-parking-2/-/commit/6521a68))
* adopt react-ui v6 renderEnvironment context ([0c119ec](https://git.skbkontur.ru/ui/ui-parking-2/-/commit/0c119ec))
* improve typescript usage ([9fdd79c](https://git.skbkontur.ru/ui/ui-parking-2/-/commit/9fdd79c))
* remove global-object ([64fae64](https://git.skbkontur.ru/ui/ui-parking-2/-/commit/64fae64))
* type module, esm-only build, exports ([60e9281](https://git.skbkontur.ru/ui/ui-parking-2/-/commit/60e9281))



## [0.1.12](/compare/@skbkontur/table@0.1.11...@skbkontur/table@0.1.12) (2026-03-27)

**Note:** Version bump only for package @skbkontur/table





## [0.1.11](https://git.skbkontur.ru/ui/ui-parking-2/compare/@skbkontur/table@0.1.10...@skbkontur/table@0.1.11) (2026-03-18)

**Note:** Version bump only for package @skbkontur/table





# [0.1.10](https://git.skbkontur.ru/ui/ui-parking-2/compare/@skbkontur/table@0.1.9...@skbkontur/table@0.1.10) (2026-03-06)


### Features

* **Table:** id type number -> number | string ([3e34aad](https://git.skbkontur.ru/ui/ui-parking-2/commits/3e34aad561c47baf24242fe0629d8c4a5d5b670e))





## [0.1.9](https://git.skbkontur.ru/ui/ui-parking-2/compare/@skbkontur/table@0.1.8...@skbkontur/table@0.1.9) (2026-03-04)

**Note:** Version bump only for package @skbkontur/table





# [0.1.8](https://git.skbkontur.ru/ui/ui-parking-2/compare/@skbkontur/table@0.1.7...@skbkontur/table@0.2.0) (2026-02-24)


### Bug Fixes

* **Table:** up react-ui peer dependency ([3976065](https://git.skbkontur.ru/ui/ui-parking-2/commits/3976065495c0bf31f483390cc581709aba6fedb1))


### Features

* **Table:** fix iframe/widget rendering ([f3af993](https://git.skbkontur.ru/ui/ui-parking-2/commits/f3af993812123d4abdebd3bd0f1320c77e829136))





## [0.1.7](https://git.skbkontur.ru/ui/ui-parking-2/compare/@skbkontur/table@0.1.6...@skbkontur/table@0.1.7) (2026-02-12)


### Bug Fixes

* **table:** resolve align type conflict ([2258dce](https://git.skbkontur.ru/ui/ui-parking-2/commits/2258dcee4d41995bf9fa71730cf9d45e16a3ee7b))





## [0.1.6](https://git.skbkontur.ru/ui/ui-parking-2/compare/@skbkontur/table@0.1.5...@skbkontur/table@0.1.6) (2026-02-11)


### Bug Fixes

* **Colors:** update shapeOtherBase interactive tokens ([a57f1d5](https://git.skbkontur.ru/ui/ui-parking-2/commits/a57f1d5b3ee0253c6f47a5e4a75672767eafdb86))





# [0.1.5](https://git.skbkontur.ru/ui/ui-parking-2/compare/@skbkontur/table@0.1.4...@skbkontur/table@0.2.0) (2026-02-05)

**Note:** Version bump only for package @skbkontur/table





## [0.1.4](https://git.skbkontur.ru/ui/ui-parking-2/compare/@skbkontur/table@0.1.3...@skbkontur/table@0.1.4) (2026-02-05)


### Bug Fixes

* **Table:** add dual publish esm+cjs for fallback with cjs react-ui for webpack5 ([7203ba0](https://git.skbkontur.ru/ui/ui-parking-2/commits/7203ba00e357e902285a59cbdadc38731ed3ea9d))
* **Table:** border radius logic for nested and popup actions using :has selector ([a153996](https://git.skbkontur.ru/ui/ui-parking-2/commits/a1539967c88f7647a8aa60ddfc50d83f6815e438))
* **Table:** fix order border radius cancel ([9e1000f](https://git.skbkontur.ru/ui/ui-parking-2/commits/9e1000f59add1481aaa58b195b47aa8fe7cde7c0))
* **Table:** integrate CommonWrapper and enable native HTML attributes passthrough for table components ([420095e](https://git.skbkontur.ru/ui/ui-parking-2/commits/420095e534baf3b717b48cefac8eb6905f77d4af))





## [0.1.3](https://git.skbkontur.ru/ui/ui-parking-2/compare/@skbkontur/table@0.1.2...@skbkontur/table@0.1.3) (2026-01-19)

**Note:** Version bump only for package @skbkontur/table





# 0.1.1 (2025-12-29)


### Features

* **Table:** add skbkontur/colors ([b6af706](https://git.skbkontur.ru/ui/ui-parking-2/commits/b6af706323cc719f68588563449eceab8dae0d14))
* **Table:** add kebabButton component ([b6af706](https://git.skbkontur.ru/ui/ui-parking-2/commits/b6af706323cc719f68588563449eceab8dae0d14))

### Bug Fixes

* **Table:** fix Table.Cell content compensator ([b6af706](https://git.skbkontur.ru/ui/ui-parking-2/commits/b6af706323cc719f68588563449eceab8dae0d14))
* **Table:** fix icons spacing ([b6af706](https://git.skbkontur.ru/ui/ui-parking-2/commits/b6af706323cc719f68588563449eceab8dae0d14))
* **icons:** DeliveryTrolleyBoxIcon64Regular ([bdf163f](https://git.skbkontur.ru/ui/ui-parking-2/commits/bdf163fe40d5621eed76e650f12a57dcfe205558))





# 0.1.0 (2025-12-17)


### Features

* **Table:** add new Table component ([c4ba013](https://git.skbkontur.ru/ui/ui-parking-2/commits/c4ba01370ba8788408eaed0487150a8b7484810c))
