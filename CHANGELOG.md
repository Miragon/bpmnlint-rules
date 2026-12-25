# Changelog

## [0.28.0](https://github.com/Miragon/bpmnlint-rules/compare/v0.27.0...v0.28.0) (2026-12-25)


### ⚠ BREAKING CHANGES

* move to Node 26.15.1 and require Node 24 ([#220](https://github.com/Miragon/bpmnlint-rules/issues/220))

### Bug Fixes

* **deps:** bump vite override to 6.4.6 (GHSA critical) ([#217](https://github.com/Miragon/bpmnlint-rules/issues/217)) ([9d941a0](https://github.com/Miragon/bpmnlint-rules/commit/9d941a0e18d4eed66d0defd324863b42ada8673e))


### Build System

* move to Node 26.15.1 and require Node 24 ([#220](https://github.com/Miragon/bpmnlint-rules/issues/220)) ([c1829d5](https://github.com/Miragon/bpmnlint-rules/commit/c1829d5d61e3f6b7d4063d873706584113fa217f))

## [0.27.0](https://github.com/Miragon/bpmnlint-rules/compare/v0.26.0...v0.27.0) (2026-12-22)


### Features

* ship the agent skills in the npm package ([#207](https://github.com/Miragon/bpmnlint-rules/issues/207)) ([4dbe03b](https://github.com/Miragon/bpmnlint-rules/commit/4dbe03bdb3a0467109414912c74f7f511ded9c70))


### Bug Fixes

* **dependabot:** drop semver-major-days where Dependabot does not support it ([#196](https://github.com/Miragon/bpmnlint-rules/issues/196)) ([30843ef](https://github.com/Miragon/bpmnlint-rules/commit/30843ef88bffc07640caa0e713e40dd469f12666))
* **deps:** bump the npm-minor-patch group with 7 updates ([#204](https://github.com/Miragon/bpmnlint-rules/issues/204)) ([f247aa8](https://github.com/Miragon/bpmnlint-rules/commit/f247aa83e68fe59a6d59c208cff7034138785090))
* **deps:** bump the npm-minor-patch group with 9 updates ([#208](https://github.com/Miragon/bpmnlint-rules/issues/208)) ([49fa257](https://github.com/Miragon/bpmnlint-rules/commit/49fa2572b8ff4e03be0c7a0bd0722ccbcc132843))
* **deps:** patch cross-spawn and markdown-it, raise Dependabot cooldown ([#194](https://github.com/Miragon/bpmnlint-rules/issues/194)) ([c639dcb](https://github.com/Miragon/bpmnlint-rules/commit/c639dcbca57fc4b7c5c4ffc434cf1d8f25f3f07f))
* **deps:** update dompurify to patched 3.5.0 ([#197](https://github.com/Miragon/bpmnlint-rules/issues/197)) ([b4cfebc](https://github.com/Miragon/bpmnlint-rules/commit/b4cfebc69e810a59915c2ca5317af9656723ae6e))

## [0.26.0](https://github.com/Miragon/bpmnlint-rules/compare/v0.25.0...v0.26.0) (2026-12-01)


### Features

* report implicit joins as errors in the strict preset ([#187](https://github.com/Miragon/bpmnlint-rules/issues/187)) ([7a45b00](https://github.com/Miragon/bpmnlint-rules/commit/7a45b00fb1a266cd57bda4df29a146f154903e52)), closes [#186](https://github.com/Miragon/bpmnlint-rules/issues/186)


### Bug Fixes

* lay out a label with a very long word or whitespace run in milliseconds ([#190](https://github.com/Miragon/bpmnlint-rules/issues/190)) ([bfb663e](https://github.com/Miragon/bpmnlint-rules/commit/bfb663ec6a3d7f1b29881915aa9665f67edc1484)), closes [#189](https://github.com/Miragon/bpmnlint-rules/issues/189)

## [0.25.0](https://github.com/Miragon/bpmnlint-rules/compare/v0.24.1...v0.25.0) (2026-11-27)


### ⚠ BREAKING CHANGES

* **deps:** the bpmnlint peer range is now >=12.2.0. The bundled bpmnlint:recommended layer imports bpmnlint/rules/no-multi-instance-termination.js, which bpmnlint ships from 12.2.0 on; with an older bpmnlint the package fails to load.

### Features

* accept a label word break only a label wider than maxWidth avoids ([#181](https://github.com/Miragon/bpmnlint-rules/issues/181)) ([6b81fba](https://github.com/Miragon/bpmnlint-rules/commit/6b81fba72185211e6da6d988c00bf11c95b61e60))
* add opt-in label-alignment rule for event and gateway labels off their centre line ([#183](https://github.com/Miragon/bpmnlint-rules/issues/183)) ([e3a3d50](https://github.com/Miragon/bpmnlint-rules/commit/e3a3d50c52f2b75f4f962c83c8c929e544b49679))
* export the naming case names and keep the naming types usable ([#184](https://github.com/Miragon/bpmnlint-rules/issues/184)) ([96385ad](https://github.com/Miragon/bpmnlint-rules/commit/96385ad255b2c862d6e62956e1617cf040e462b5))


### Bug Fixes

* **deps:** bump the npm-minor-patch group with 9 updates ([#178](https://github.com/Miragon/bpmnlint-rules/issues/178)) ([9d81afe](https://github.com/Miragon/bpmnlint-rules/commit/9d81afe47cb5637bf736766595683ea585888fb4))
* **deps:** require bpmnlint 12.2.0, the oldest version that has every rule we bundle ([#185](https://github.com/Miragon/bpmnlint-rules/issues/185)) ([fb3f0fb](https://github.com/Miragon/bpmnlint-rules/commit/fb3f0fbb918734140173cf25e1f213efa2d9a398))
* stop rules from walking the parts of a model they never read ([#176](https://github.com/Miragon/bpmnlint-rules/issues/176)) ([3b2e997](https://github.com/Miragon/bpmnlint-rules/commit/3b2e9976dc8329e8a9ef3ab25b7f1a7066ceffd6))

## [0.24.1](https://github.com/Miragon/bpmnlint-rules/compare/v0.24.0...v0.24.1) (2026-11-26)


### Bug Fixes

* report every label bpmn-js breaks inside a word ([#174](https://github.com/Miragon/bpmnlint-rules/issues/174)) ([104d9ed](https://github.com/Miragon/bpmnlint-rules/commit/104d9ed0b5cc2ffeb94f29dedc3796d006d7b874))

## [0.24.0](https://github.com/Miragon/bpmnlint-rules/compare/v0.23.0...v0.24.0) (2026-11-23)


### Features

* add label-placement rule for labels on flows or narrower than a word ([#156](https://github.com/Miragon/bpmnlint-rules/issues/156)) ([cedd931](https://github.com/Miragon/bpmnlint-rules/commit/cedd9316d57dbf370d681a0da12210aba4d79046))
* add opt-in text-annotation-fit rule for annotations too small for their text ([#158](https://github.com/Miragon/bpmnlint-rules/issues/158)) ([86ee78e](https://github.com/Miragon/bpmnlint-rules/commit/86ee78e4fb3d28329758afb83ce9e09fe8bde8a8))
* export every rule factory from the package root and decide external tasks in toolkit/engine ([#169](https://github.com/Miragon/bpmnlint-rules/issues/169)) ([26f231b](https://github.com/Miragon/bpmnlint-rules/commit/26f231bf2545d14e2a7892bfef7590c95baf7c2c))


### Bug Fixes

* freeze the published configs and resolver entries ([#167](https://github.com/Miragon/bpmnlint-rules/issues/167)) ([f91ea11](https://github.com/Miragon/bpmnlint-rules/commit/f91ea110bb4ae63a1160e56794385b508cf89dca))

## [0.23.0](https://github.com/Miragon/bpmnlint-rules/compare/v0.22.0...v0.23.0) (2026-11-23)


### Features

* **resolver:** lint a diagram against the Camunda version it targets ([#166](https://github.com/Miragon/bpmnlint-rules/issues/166)) ([5da8a0f](https://github.com/Miragon/bpmnlint-rules/commit/5da8a0fb77241cdac2ed5135acbd68490849afa1))


### Bug Fixes

* **fixtures:** move the flow-orthogonal gateway label off its outgoing flow ([#159](https://github.com/Miragon/bpmnlint-rules/issues/159)) ([f399138](https://github.com/Miragon/bpmnlint-rules/commit/f3991382c4cdd1883110e020899794a901f6896b))

## [0.22.0](https://github.com/Miragon/bpmnlint-rules/compare/v0.21.0...v0.22.0) (2026-11-03)


### ⚠ BREAKING CHANGES

* rename all preset to strict and define the semver contract ([#137](https://github.com/Miragon/bpmnlint-rules/issues/137))
* split src/lib into core and toolkit, rename di namespace to diagram ([#138](https://github.com/Miragon/bpmnlint-rules/issues/138))

### Features

* rename all preset to strict and define the semver contract ([#137](https://github.com/Miragon/bpmnlint-rules/issues/137)) ([abed69b](https://github.com/Miragon/bpmnlint-rules/commit/abed69bf2285da3d6b43eb8e6fb6d71b79568164))


### Code Refactoring

* split src/lib into core and toolkit, rename di namespace to diagram ([#138](https://github.com/Miragon/bpmnlint-rules/issues/138)) ([5cf41c0](https://github.com/Miragon/bpmnlint-rules/commit/5cf41c0a36b4ce4dcdda83d7888af8150a6834d7))

## [0.21.0](https://github.com/Miragon/bpmnlint-rules/compare/v0.20.0...v0.21.0) (2026-11-02)


### ⚠ BREAKING CHANGES

* **async-continuations:** configure expected save points per BPMN element ([#131](https://github.com/Miragon/bpmnlint-rules/issues/131))

### Features

* **async-continuations:** configure expected save points per BPMN element ([#131](https://github.com/Miragon/bpmnlint-rules/issues/131)) ([c0b0de3](https://github.com/Miragon/bpmnlint-rules/commit/c0b0de3ae30f4e39319fa4999173c8debe4178ce))

## [0.20.0](https://github.com/Miragon/bpmnlint-rules/compare/v0.19.0...v0.20.0) (2026-11-02)


### Features

* **camunda-8:** target Camunda 8.11 and bundle timer-past-date ([#124](https://github.com/Miragon/bpmnlint-rules/issues/124)) ([a9a4905](https://github.com/Miragon/bpmnlint-rules/commit/a9a490528634d8f89454ddcb43b3d90d9b0abf20))


### Bug Fixes

* **async-continuations:** skip timer start events in the startEvents check ([#128](https://github.com/Miragon/bpmnlint-rules/issues/128)) ([6310a26](https://github.com/Miragon/bpmnlint-rules/commit/6310a26c4fb29d742cb8958edaa9ace6c2c19382))

## [0.19.0](https://github.com/Miragon/bpmnlint-rules/compare/v0.18.0...v0.19.0) (2026-10-28)


### Features

* expose element-id prefix resolution on ElementIdConvention ([#111](https://github.com/Miragon/bpmnlint-rules/issues/111)) ([f0f3d72](https://github.com/Miragon/bpmnlint-rules/commit/f0f3d7236633a4474db54b26039f088e18220566)), closes [#110](https://github.com/Miragon/bpmnlint-rules/issues/110)

## [0.18.0](https://github.com/Miragon/bpmnlint-rules/compare/v0.17.0...v0.18.0) (2026-10-28)


### ⚠ BREAKING CHANGES

* cover collaboration, data and artifact elements in element-id-naming defaults ([#108](https://github.com/Miragon/bpmnlint-rules/issues/108))

### Features

* cover collaboration, data and artifact elements in element-id-naming defaults ([#108](https://github.com/Miragon/bpmnlint-rules/issues/108)) ([ca6dcf7](https://github.com/Miragon/bpmnlint-rules/commit/ca6dcf75389617217ae47a15a3be8866da674520))

## [0.17.0](https://github.com/Miragon/bpmnlint-rules/compare/v0.16.0...v0.17.0) (2026-10-24)


### ⚠ BREAKING CHANGES

* the naming, geometry and di helper namespaces export classes instead of some functions: ValueNamingScheme replaces resolveValueNaming/matchesValueNaming/describeValueNaming, ElementIdConvention replaces createElementIdCheck and its helpers, BboxIndex replaces indexBboxes and DiagramPlane.allOf replaces collectByPlane.

### Code Refactoring

* move to a classes-first architecture with deep lib modules ([#102](https://github.com/Miragon/bpmnlint-rules/issues/102)) ([30a2f22](https://github.com/Miragon/bpmnlint-rules/commit/30a2f223b6d00bcb538dcf1a8b5e829c40e64a6c))

## [0.16.0](https://github.com/Miragon/bpmnlint-rules/compare/v0.15.0...v0.16.0) (2026-10-22)


### ⚠ BREAKING CHANGES

* plugin:@miragon/rules/all now reports worker topics and message names that are not camelCase segments joined by a dot.

### Features

* add message-name-naming and worker-topic-naming rules ([#84](https://github.com/Miragon/bpmnlint-rules/issues/84)) ([6a64f23](https://github.com/Miragon/bpmnlint-rules/commit/6a64f23ec023ee60cf23c16c41bf9ff7113e2209)), closes [#68](https://github.com/Miragon/bpmnlint-rules/issues/68)

## [0.15.0](https://github.com/Miragon/bpmnlint-rules/compare/v0.14.0...v0.15.0) (2026-10-21)


### Features

* **async-continuations:** check Camunda 7 save points ([#94](https://github.com/Miragon/bpmnlint-rules/issues/94)) ([135fb40](https://github.com/Miragon/bpmnlint-rules/commit/135fb400f2ec5f91be883dd46b3d06a1fba5362a))

## [0.14.0](https://github.com/Miragon/bpmnlint-rules/compare/v0.13.0...v0.14.0) (2026-10-18)


### Features

* **plugin:** ship the BPMN style-guide skills as a Claude Code plugin ([#89](https://github.com/Miragon/bpmnlint-rules/issues/89)) ([6bbd9ab](https://github.com/Miragon/bpmnlint-rules/commit/6bbd9ab32092e9c5c7efc176744fb350aad86c96))

## [0.13.0](https://github.com/Miragon/bpmnlint-rules/compare/v0.12.1...v0.13.0) (2026-10-15)


### ⚠ BREAKING CHANGES

* **exclusive-gateway-marker-visible:** report exclusive gateways drawn without their X marker ([#86](https://github.com/Miragon/bpmnlint-rules/issues/86))

### Features

* **element-id-naming:** support kebab-case as a case option ([#83](https://github.com/Miragon/bpmnlint-rules/issues/83)) ([25c9a49](https://github.com/Miragon/bpmnlint-rules/commit/25c9a498136d197f7cdea14c61cd431dd9ecea9d))
* **exclusive-gateway-marker-visible:** report exclusive gateways drawn without their X marker ([#86](https://github.com/Miragon/bpmnlint-rules/issues/86)) ([fe00067](https://github.com/Miragon/bpmnlint-rules/commit/fe00067219a698fb4b18f2615e84c8aa997aba12))

## [0.12.1](https://github.com/Miragon/bpmnlint-rules/compare/v0.12.0...v0.12.1) (2026-10-13)


### Bug Fixes

* **element-id-naming:** fall back for a case named after an Object.prototype key ([#79](https://github.com/Miragon/bpmnlint-rules/issues/79)) ([0aa61f1](https://github.com/Miragon/bpmnlint-rules/commit/0aa61f16b3725b238ffeba827f5d85acaa90dd15)), closes [#77](https://github.com/Miragon/bpmnlint-rules/issues/77)
* load the ESM build in plain Node ([#78](https://github.com/Miragon/bpmnlint-rules/issues/78)) ([8eec416](https://github.com/Miragon/bpmnlint-rules/commit/8eec416ac591f006d951dc9cf013bd389f3d1899)), closes [#74](https://github.com/Miragon/bpmnlint-rules/issues/74)
* require bpmnlint &gt;= 11.14.0 and use the full rule names in doc comments ([#71](https://github.com/Miragon/bpmnlint-rules/issues/71)) ([1e787a2](https://github.com/Miragon/bpmnlint-rules/commit/1e787a246a9620dd7990931c9f4a269c8b626ccf))

## [0.12.0](https://github.com/Miragon/bpmnlint-rules/compare/v0.11.1...v0.12.0) (2026-10-09)


### ⚠ BREAKING CHANGES

* add boundary-event-marker-overlap rule ([#65](https://github.com/Miragon/bpmnlint-rules/issues/65))

### Features

* add boundary-event-marker-overlap rule ([#65](https://github.com/Miragon/bpmnlint-rules/issues/65)) ([cc7d1d9](https://github.com/Miragon/bpmnlint-rules/commit/cc7d1d98ef09cdb50b2334f85e0175604c354726))

## [0.11.1](https://github.com/Miragon/bpmnlint-rules/compare/v0.11.0...v0.11.1) (2026-10-02)


### Bug Fixes

* make flow-crossing and flow-through-element linear on large models ([#58](https://github.com/Miragon/bpmnlint-rules/issues/58)) ([635e24b](https://github.com/Miragon/bpmnlint-rules/commit/635e24b70f818dc59bd72eed4c1e2f9eb6fdbce7))

## [0.11.0](https://github.com/Miragon/bpmnlint-rules/compare/v0.10.1...v0.11.0) (2026-10-02)


### Features

* **camunda-8:** bundle camunda-compat unresolvable-secret-reference rule ([#54](https://github.com/Miragon/bpmnlint-rules/issues/54)) ([b7ecab9](https://github.com/Miragon/bpmnlint-rules/commit/b7ecab9844497c41b151335a82b939b4ebdf3b7c))

## [0.10.1](https://github.com/Miragon/bpmnlint-rules/compare/v0.10.0...v0.10.1) (2026-09-18)


### Bug Fixes

* **test:** parse npm pack --json across npm versions in distro smoke ([#46](https://github.com/Miragon/bpmnlint-rules/issues/46)) ([de6d542](https://github.com/Miragon/bpmnlint-rules/commit/de6d542948b027fe7c893dfbf63e0c2fca01b99e))

## [0.10.0](https://github.com/Miragon/bpmnlint-rules/compare/v0.9.0...v0.10.0) (2026-08-22)


### Features

* **engine-config:** decouple Miragon preset from engine in getDefaultLintConfig ([#36](https://github.com/Miragon/bpmnlint-rules/issues/36)) ([559c7d4](https://github.com/Miragon/bpmnlint-rules/commit/559c7d444e17f9e19c4e0ee03d464d6e8681156a))

## [0.9.0](https://github.com/Miragon/bpmnlint-rules/compare/v0.8.0...v0.9.0) (2026-08-22)


### Features

* **element-id-naming:** event-definition-aware prefixes ([#34](https://github.com/Miragon/bpmnlint-rules/issues/34)) ([ac36104](https://github.com/Miragon/bpmnlint-rules/commit/ac36104ac01ebf168489723a23217d90493f3af3))

## [0.8.0](https://github.com/Miragon/bpmnlint-rules/compare/v0.7.0...v0.8.0) (2026-08-22)


### ⚠ BREAKING CHANGES

* add flow-orthogonal layout rule ([#33](https://github.com/Miragon/bpmnlint-rules/issues/33))
* **flow-connection-side:** role-aware gateway/event return exits, stricter gateway entry ([#29](https://github.com/Miragon/bpmnlint-rules/issues/29))

### Features

* add flow-orthogonal layout rule ([#33](https://github.com/Miragon/bpmnlint-rules/issues/33)) ([c15cf95](https://github.com/Miragon/bpmnlint-rules/commit/c15cf95b688bbe54d8a2112deb470232778a6104))
* **flow-connection-side:** role-aware gateway/event return exits, stricter gateway entry ([#29](https://github.com/Miragon/bpmnlint-rules/issues/29)) ([c18ea0a](https://github.com/Miragon/bpmnlint-rules/commit/c18ea0a69b547a850a737816b95e871da0874e75))

## [0.7.0](https://github.com/Miragon/bpmnlint-rules/compare/v0.6.0...v0.7.0) (2026-08-21)


### ⚠ BREAKING CHANGES

* **flow-connection-side:** role-aware return-flow docking and minimum stub length ([#27](https://github.com/Miragon/bpmnlint-rules/issues/27))
* add flow-crossing layout rule ([#26](https://github.com/Miragon/bpmnlint-rules/issues/26))

### Features

* add flow-crossing layout rule ([#26](https://github.com/Miragon/bpmnlint-rules/issues/26)) ([82ce7d4](https://github.com/Miragon/bpmnlint-rules/commit/82ce7d45cbf139446438b42384c9658a5ff021a0))
* **flow-connection-side:** role-aware return-flow docking and minimum stub length ([#27](https://github.com/Miragon/bpmnlint-rules/issues/27)) ([d9a5ad5](https://github.com/Miragon/bpmnlint-rules/commit/d9a5ad54a0a86aa8a2c539ae8bd7ebe33495b5e8))
* **flow-target-alignment:** align expanded sub-processes by inner start event ([#21](https://github.com/Miragon/bpmnlint-rules/issues/21)) ([a10ef9d](https://github.com/Miragon/bpmnlint-rules/commit/a10ef9de59fb4957bd21434d55b3a803a78f633a))

## [0.6.0](https://github.com/Miragon/bpmnlint-rules/compare/v0.5.0...v0.6.0) (2026-08-21)


### Features

* allow return flows in flow-connection-side rule ([#17](https://github.com/Miragon/bpmnlint-rules/issues/17)) ([9cb254c](https://github.com/Miragon/bpmnlint-rules/commit/9cb254c9d69bba4fa4accd808e2a41457bf48b84))
* **flow-target-alignment:** make exempt element types configurable ([#20](https://github.com/Miragon/bpmnlint-rules/issues/20)) ([9aa177b](https://github.com/Miragon/bpmnlint-rules/commit/9aa177bc7ef55d87a9ac8cdf2e28f330a7039209))

## [0.5.0](https://github.com/Miragon/bpmnlint-rules/compare/v0.4.0...v0.5.0) (2026-08-20)


### Features

* split recommended into recommended-for-modeling and -for-automation ([#13](https://github.com/Miragon/bpmnlint-rules/issues/13)) ([494c8bf](https://github.com/Miragon/bpmnlint-rules/commit/494c8bf86868cba614aeda184e2b7c730a8a7c4a))

## [0.4.0](https://github.com/Miragon/bpmnlint-rules/compare/v0.3.0...v0.4.0) (2026-08-20)


### ⚠ BREAKING CHANGES

* the default naming convention now expects a camelCase body after the type prefix. Consumers that enable the rule without an explicit `case` (e.g. via plugin:@miragon/rules/all) will see IDs with a PascalCase body reported. Set `"case": "PascalCase"` to keep the old behaviour.

### Features

* default element-id-naming case to camelCase ([#14](https://github.com/Miragon/bpmnlint-rules/issues/14)) ([0979480](https://github.com/Miragon/bpmnlint-rules/commit/0979480223e001eff4ebe8f7f62871387e618aca))

## [0.3.0](https://github.com/Miragon/bpmnlint-rules/compare/v0.2.0...v0.3.0) (2026-08-20)


### Features

* add flow-connection-side rule and add-bpmn-rule skill ([#9](https://github.com/Miragon/bpmnlint-rules/issues/9)) ([6a7b8fd](https://github.com/Miragon/bpmnlint-rules/commit/6a7b8fd9383b94dae0d1ab6c650e77c578a9bba3))
* add flow-target-alignment rule ([#12](https://github.com/Miragon/bpmnlint-rules/issues/12)) ([9966463](https://github.com/Miragon/bpmnlint-rules/commit/9966463752b934b8e31b6c0b791ed2d4cdfc5a2e))

## [0.2.0](https://github.com/Miragon/bpmnlint-rules/compare/v0.1.0...v0.2.0) (2026-08-20)


### Features

* initial @miragon/bpmnlint-plugin-rules package ([#1](https://github.com/Miragon/bpmnlint-rules/issues/1)) ([447978c](https://github.com/Miragon/bpmnlint-rules/commit/447978c2f8c628c5f145f2e7389bdca5f3752406))
