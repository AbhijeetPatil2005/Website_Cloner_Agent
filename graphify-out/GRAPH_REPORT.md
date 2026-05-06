# Graph Report - Website_Cloner_Agent  (2026-05-06)

## Corpus Check
- 10 files · ~5,337 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 70 nodes · 161 edges · 6 communities detected
- Extraction: 87% EXTRACTED · 13% INFERRED · 0% AMBIGUOUS · INFERRED: 21 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_Community 0|Community 0]]
- [[_COMMUNITY_Community 1|Community 1]]
- [[_COMMUNITY_Community 2|Community 2]]
- [[_COMMUNITY_Community 3|Community 3]]
- [[_COMMUNITY_Community 4|Community 4]]
- [[_COMMUNITY_Community 5|Community 5]]

## God Nodes (most connected - your core abstractions)
1. `runAgentTurn()` - 14 edges
2. `createChatCompletion()` - 10 edges
3. `validateCloneBundle()` - 10 edges
4. `resolveSafeOutputPath()` - 9 edges
5. `main()` - 8 edges
6. `isGroqConfigured()` - 8 edges
7. `write_text_file()` - 6 edges
8. `normalizeOutputRelativePath()` - 6 edges
9. `qualityGateForOutput()` - 5 edges
10. `validateCloneFile()` - 5 edges

## Surprising Connections (you probably didn't know these)
- `getClient()` --calls--> `createLlmClient()`  [INFERRED]
  src\agentLoop.ts → src\llmConfig.ts
- `runAgentTurn()` --calls--> `clipChatMessagesForLlm()`  [INFERRED]
  src\agentLoop.ts → src\chatCompletion.ts
- `runAgentTurn()` --calls--> `createChatCompletion()`  [INFERRED]
  src\agentLoop.ts → src\chatCompletion.ts
- `runAgentTurn()` --calls--> `getAgentStepDelayMs()`  [INFERRED]
  src\agentLoop.ts → src\llmPacing.ts
- `runAgentTurn()` --calls--> `parseAgentStep()`  [INFERRED]
  src\agentLoop.ts → src\parseStep.ts

## Communities

### Community 0 - "Community 0"
Cohesion: 0.27
Nodes (11): getAgentMaxTokens(), getClient(), inferLatestSiteDirectory(), logStep(), logToolObserve(), normalizeToolArgs(), observePayload(), qualityGateForOutput() (+3 more)

### Community 1 - "Community 1"
Cohesion: 0.38
Nodes (11): ensure_directory(), normalizeOutputRelativePath(), open_in_browser(), openDefaultBrowser(), read_text_file(), requireNonEmptyPathArg(), resolveOutputAbsolute(), resolveOutputFileUrl() (+3 more)

### Community 2 - "Community 2"
Cohesion: 0.3
Nodes (10): backoffMsForAttempt(), clipChatMessagesForLlm(), createChatCompletion(), getContextMaxMessages(), getFallbackModels(), getMaxRetries(), retryAfterMsFromError(), sleep() (+2 more)

### Community 3 - "Community 3"
Cohesion: 0.32
Nodes (10): createSession(), main(), printBanner(), printOpenLinksFromSteps(), toolPathFromArgs(), clampInterval(), getAgentStepDelayMs(), getMinRequestIntervalMs() (+2 more)

### Community 4 - "Community 4"
Cohesion: 0.38
Nodes (10): countRegex(), extractColorPalette(), findBrokenHashAnchors(), findMissingJsSelectors(), hasSingleToneGradient(), validateCloneBundle(), validateCloneFile(), validateCss() (+2 more)

### Community 5 - "Community 5"
Cohesion: 0.54
Nodes (7): createLlmClient(), explicitBase(), geminiApiKeyFromEnv(), getLlmModel(), groqApiKeyFromEnv(), hasConfiguredApiKey(), pickCredentials()

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `runAgentTurn()` connect `Community 0` to `Community 2`, `Community 3`?**
  _High betweenness centrality (0.118) - this node is a cross-community bridge._
- **Why does `createChatCompletion()` connect `Community 2` to `Community 0`, `Community 3`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Why does `main()` connect `Community 3` to `Community 0`, `Community 5`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Are the 5 inferred relationships involving `runAgentTurn()` (e.g. with `clipChatMessagesForLlm()` and `createChatCompletion()`) actually correct?**
  _`runAgentTurn()` has 5 INFERRED edges - model-reasoned connections that need verification._
- **Are the 3 inferred relationships involving `createChatCompletion()` (e.g. with `runAgentTurn()` and `paceNextRequestStart()`) actually correct?**
  _`createChatCompletion()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Are the 5 inferred relationships involving `main()` (e.g. with `hasConfiguredApiKey()` and `createSession()`) actually correct?**
  _`main()` has 5 INFERRED edges - model-reasoned connections that need verification._