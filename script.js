// Smart Vietnamese Text Splitter Logic
document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const inputText = document.getElementById('input-text');
  const outputText = document.getElementById('output-text');
  const splitMode = document.getElementById('split-mode');
  const paramContainer = document.getElementById('param-container');
  const paramLabel = document.getElementById('param-label');
  const paramRangeWrapper = document.getElementById('param-range-wrapper');
  const paramMinWrapper = document.getElementById('param-min-wrapper');
  const paramMaxWrapper = document.getElementById('param-max-wrapper');
  const paramMinWords = document.getElementById('param-min-words');
  const paramValue = document.getElementById('param-value');
  const paramUnitLabel = document.getElementById('param-unit-label');
  const paramCustomDelim = document.getElementById('param-custom-delim');
  const linebreakStyle = document.getElementById('linebreak-style');
  const prefixStyle = document.getElementById('prefix-style');
  
  // Checkboxes
  const liveUpdate = document.getElementById('live-update');
  const optEnableDict = document.getElementById('opt-enable-dict');
  const optMatchCase = document.getElementById('opt-match-case');
  const optRemoveHyphens = document.getElementById('opt-remove-hyphens');
  const optBreakCommas = document.getElementById('opt-break-commas');
  const optCleanSpaces = document.getElementById('opt-clean-spaces');
  const optEndingPeriod = document.getElementById('opt-ending-period');
  const optCapitalize = document.getElementById('opt-capitalize');
  const optRemoveEmpty = document.getElementById('opt-remove-empty');
  const optSmartAbbrev = document.getElementById('opt-smart-abbrev');

  // Stats
  const inChars = document.getElementById('in-chars');
  const inWords = document.getElementById('in-words');
  const inParagraphs = document.getElementById('in-paragraphs');
  const outChars = document.getElementById('out-chars');
  const outWords = document.getElementById('out-words');
  const outParagraphs = document.getElementById('out-paragraphs');

  // Buttons & Modals
  const btnOpenDict = document.getElementById('btn-open-dict');
  const dictCountBadge = document.getElementById('dict-count-badge');
  const dictModal = document.getElementById('dict-modal');
  const dictModalClose = document.getElementById('dict-modal-close');
  const dictMatchCaseToggle = document.getElementById('dict-match-case-toggle');
  const dictAddForm = document.getElementById('dict-add-form');
  const dictInputFrom = document.getElementById('dict-input-from');
  const dictInputTo = document.getElementById('dict-input-to');
  const dictSearch = document.getElementById('dict-search');
  const dictBtnReset = document.getElementById('dict-btn-reset');
  const dictBtnClear = document.getElementById('dict-btn-clear');
  const dictTableBody = document.getElementById('dict-table-body');
  const dictEmptyState = document.getElementById('dict-empty-state');
  const dictTotalCount = document.getElementById('dict-total-count');
  const dictBtnDone = document.getElementById('dict-btn-done');

  const btnProcessManual = document.getElementById('btn-process-manual');
  const btnCopy = document.getElementById('btn-copy');
  const copyBtnText = document.getElementById('copy-btn-text');
  const btnDownload = document.getElementById('btn-download');
  const btnClear = document.getElementById('btn-clear');
  const btnPaste = document.getElementById('btn-paste');
  const btnUpload = document.getElementById('btn-upload');
  const fileInput = document.getElementById('file-input');
  const btnLoadSample = document.getElementById('btn-load-sample');
  const themeToggle = document.getElementById('theme-toggle');
  const toast = document.getElementById('toast');
  const toastMessage = document.getElementById('toast-message');
  const presetButtons = document.querySelectorAll('.preset-btn');

  // Output View Switcher & Line-by-Line List
  const viewModeText = document.getElementById('view-mode-text');
  const viewModeLines = document.getElementById('view-mode-lines');
  const outputLinesContainer = document.getElementById('output-lines-container');
  const outputLinesList = document.getElementById('output-lines-list');
  const outputLinesEmpty = document.getElementById('output-lines-empty');
  let currentOutputChunks = [];

  // Default Replacement Dictionary
  const DEFAULT_DICTIONARY = [
    { from: 'Ít-ra-en', to: 'Ít ra ên' },
    { from: 'ít-ra-en', to: 'ít ra ên' },
    { from: 'Dơ-rúp-ba-ven', to: 'Dơ rúp ba ven' },
    { from: 'dơ-rúp-ba-ven', to: 'dơ rúp ba ven' },
    { from: 'A-bơ-ra-ham', to: 'A bơ ra ham' },
    { from: 'a-bơ-ra-ham', to: 'a bơ ra ham' },
    { from: 'Bết-lê-hem', to: 'Bết lê hem' },
    { from: 'bết-lê-hem', to: 'bết lê hem' },
    { from: 'Giê-ru-sa-lem', to: 'Giê ru sa lem' },
    { from: 'giê-ru-sa-lem', to: 'giê ru sa lem' },
    { from: 'Giê-xu', to: 'Giê su' },
    { from: 'giê-xu', to: 'giê su' },
    { from: 'Đa-vít', to: 'Đa vít' },
    { from: 'đa-vít', to: 'đa vít' },
    { from: 'Môi-se', to: 'Môi se' },
    { from: 'môi-se', to: 'môi se' },
    { from: 'Sa-lô-môn', to: 'Sa lô môn' },
    { from: 'sa-lô-môn', to: 'sa lô môn' },
    { from: 'Phao-lô', to: 'Phao lô' },
    { from: 'phao-lô', to: 'phao lô' },
    { from: 'Phi-líp', to: 'Phi líp' },
    { from: 'phi-líp', to: 'phi líp' },
    { from: 'Ti-mô-thê', to: 'Ti mô thê' },
    { from: 'ti-mô-thê', to: 'ti mô thê' },
    { from: 'Gia-cốp', to: 'Gia cốp' },
    { from: 'gia-cốp', to: 'gia cốp' },
    { from: 'Ma-ri-a', to: 'Ma ri a' },
    { from: 'ma-ri-a', to: 'ma ri a' },
    { from: 'Sa-ma-ri', to: 'Sa ma ri' },
    { from: 'sa-ma-ri', to: 'sa ma ri' }
  ];

  let currentDictionary = [];

  function escapeHtml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function updateDictCountBadge() {
    if (dictCountBadge) dictCountBadge.textContent = currentDictionary.length;
    if (dictTotalCount) dictTotalCount.textContent = currentDictionary.length;
  }

  function loadDictionary() {
    const saved = localStorage.getItem('text_splitter_dictionary');
    if (saved) {
      try {
        currentDictionary = JSON.parse(saved);
      } catch (e) {
        currentDictionary = [...DEFAULT_DICTIONARY];
      }
    } else {
      currentDictionary = [...DEFAULT_DICTIONARY];
    }
    updateDictCountBadge();
  }

  function saveDictionary() {
    localStorage.setItem('text_splitter_dictionary', JSON.stringify(currentDictionary));
    updateDictCountBadge();
  }

  function renderDictionaryTable(filter = '') {
    if (!dictTableBody) return;
    dictTableBody.innerHTML = '';
    const q = filter.toLowerCase();
    const filtered = currentDictionary.filter(p => 
      p.from.toLowerCase().includes(q) || (p.to && p.to.toLowerCase().includes(q))
    );

    if (filtered.length === 0) {
      if (dictEmptyState) dictEmptyState.classList.remove('hidden');
    } else {
      if (dictEmptyState) dictEmptyState.classList.add('hidden');
      filtered.forEach((pair, idx) => {
        const originalIndex = currentDictionary.indexOf(pair);
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-slate-50 dark:hover:bg-slate-800/40 transition';
        tr.innerHTML = `
          <td class="px-4 py-2.5 font-medium text-slate-800 dark:text-slate-200">
            <span class="inline-block px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono whitespace-pre">${escapeHtml(pair.from)}</span>
          </td>
          <td class="px-4 py-2.5 text-purple-600 dark:text-purple-400 font-semibold">
            <span class="inline-block px-2 py-0.5 rounded bg-purple-50 dark:bg-purple-950/60 border border-purple-200/60 dark:border-purple-800/40 font-mono whitespace-pre">${escapeHtml(pair.to)}</span>
          </td>
          <td class="px-4 py-2.5 text-right">
            <button class="btn-delete-pair text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 p-1 rounded transition" data-index="${originalIndex}" title="Xóa từ này">
              <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            </button>
          </td>
        `;
        dictTableBody.appendChild(tr);
      });
    }

    // Attach delete handlers
    dictTableBody.querySelectorAll('.btn-delete-pair').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const index = parseInt(btn.getAttribute('data-index'));
        if (!isNaN(index) && index >= 0 && index < currentDictionary.length) {
          const removed = currentDictionary.splice(index, 1);
          saveDictionary();
          renderDictionaryTable(dictSearch ? dictSearch.value : '');
          triggerProcess();
          showToast(`Đã xóa từ "${removed[0].from}" khỏi bảng!`);
        }
      });
    });

    updateDictCountBadge();
    if (window.lucide) lucide.createIcons();
  }

  function applyDictionaryReplacements(text) {
    if (!optEnableDict || !optEnableDict.checked || !currentDictionary.length) return text;
    let result = text;
    const isMatchCase = optMatchCase ? optMatchCase.checked : false;
    // Sort by length descending so longer words/phrases match first
    const sorted = [...currentDictionary].sort((a, b) => b.from.length - a.from.length);

    for (const pair of sorted) {
      if (!pair.from || pair.to === undefined) continue;
      const escaped = escapeRegExp(pair.from);

      if (isMatchCase) {
        // Exact match: only replace exact case
        const regex = new RegExp(escaped, 'g');
        result = result.replace(regex, pair.to);
      } else {
        // Case-insensitive match with smart casing
        const regex = new RegExp(escaped, 'gi');
        result = result.replace(regex, (match) => {
          // 1. All uppercase
          if (match === match.toUpperCase() && match !== match.toLowerCase()) {
            return pair.to.toUpperCase();
          }
          // 2. Starts with capital letter (e.g. "Ít-ra-en", "En", "Á")
          if (match[0] && match[0] === match[0].toUpperCase() && match[0] !== match[0].toLowerCase()) {
            return pair.to.replace(/\S/, (c) => c.toUpperCase());
          }
          // 3. Exact replacement (preserves spaces, e.g. ' ên')
          return pair.to;
        });
      }
    }
    return result;
  }

  function openDictModal() {
    renderDictionaryTable(dictSearch ? dictSearch.value : '');
    dictModal.classList.remove('hidden');
    setTimeout(() => {
      dictModal.classList.remove('opacity-0');
      dictModal.classList.add('flex', 'opacity-100');
    }, 10);
    document.body.classList.add('overflow-hidden');
    if (window.lucide) lucide.createIcons();
  }

  function closeDictModal() {
    dictModal.classList.remove('opacity-100');
    dictModal.classList.add('opacity-0');
    setTimeout(() => {
      dictModal.classList.add('hidden');
      dictModal.classList.remove('flex');
      document.body.classList.remove('overflow-hidden');
    }, 200);
  }

  // Sample Vietnamese Text
  const sampleText = `Trí tuệ nhân tạo (AI) đang thay đổi cách chúng ta làm việc và sáng tạo nội dung hàng ngày. Tại TP.HCM và Hà Nội, nhiều doanh nghiệp đã ứng dụng công nghệ xử lý ngôn ngữ tự nhiên để tự động hóa quy trình chăm sóc khách hàng, marketing, v.v. Theo một báo cáo năm 2025, hơn 68.5% các nhà sáng tạo nội dung trên TikTok và YouTube sử dụng AI để lên kịch bản và tạo phụ đề video. Bạn có muốn nâng cao hiệu suất làm việc của mình ngay hôm nay không? Hãy bắt đầu bằng việc tối ưu hóa quy trình viết và chia nhỏ các đoạn văn bản dài thành từng ý ngắn gọn, súc tích! Điều này không chỉ giúp người đọc dễ tiếp thu thông tin hơn, mà còn tối ưu hóa định dạng cho các bài đăng trên mạng xã hội. Chúc bạn có những trải nghiệm làm việc thật hiệu quả và thành công!`;

  // Init Theme
  if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }

  themeToggle.addEventListener('click', () => {
    document.documentElement.classList.toggle('dark');
    if (document.documentElement.classList.contains('dark')) {
      localStorage.theme = 'dark';
    } else {
      localStorage.theme = 'light';
    }
  });

  // UI Event: Switch split mode
  function updateParamUI() {
    const mode = splitMode.value;
    if (mode === 'words_punct') {
      paramContainer.classList.remove('hidden');
      paramLabel.textContent = '2. Giới hạn số từ (Tối thiểu ➔ Tối đa)';
      paramRangeWrapper.classList.remove('hidden');
      paramRangeWrapper.className = 'grid grid-cols-2 gap-2';
      paramMinWrapper.classList.remove('hidden');
      paramValue.classList.remove('hidden');
      if (parseInt(paramMinWords.value) < 1 || !paramMinWords.value) paramMinWords.value = '10';
      if (parseInt(paramValue.value) < 5 || !paramValue.value) paramValue.value = '25';
      paramValue.min = '2';
      if (paramUnitLabel) paramUnitLabel.textContent = 'max';
      paramCustomDelim.classList.add('hidden');
    } else if (mode === 'sentences') {
      paramContainer.classList.remove('hidden');
      paramLabel.textContent = '2. Số câu mỗi đoạn';
      paramRangeWrapper.classList.remove('hidden');
      paramRangeWrapper.className = 'flex';
      paramMinWrapper.classList.add('hidden');
      paramValue.classList.remove('hidden');
      paramValue.value = paramValue.value || '1';
      paramValue.min = '1';
      if (paramUnitLabel) paramUnitLabel.textContent = 'câu';
      paramCustomDelim.classList.add('hidden');
    } else if (mode === 'words') {
      paramContainer.classList.remove('hidden');
      paramLabel.textContent = '2. Giới hạn số từ (Tối thiểu ➔ Tối đa)';
      paramRangeWrapper.classList.remove('hidden');
      paramRangeWrapper.className = 'grid grid-cols-2 gap-2';
      paramMinWrapper.classList.remove('hidden');
      paramValue.classList.remove('hidden');
      if (parseInt(paramMinWords.value) < 1 || !paramMinWords.value) paramMinWords.value = '10';
      if (parseInt(paramValue.value) < 5 || !paramValue.value) paramValue.value = '30';
      paramValue.min = '2';
      if (paramUnitLabel) paramUnitLabel.textContent = 'max';
      paramCustomDelim.classList.add('hidden');
    } else if (mode === 'chars') {
      paramContainer.classList.remove('hidden');
      paramLabel.textContent = '2. Số ký tự tối đa / đoạn';
      paramRangeWrapper.classList.remove('hidden');
      paramRangeWrapper.className = 'flex';
      paramMinWrapper.classList.add('hidden');
      paramValue.classList.remove('hidden');
      if (parseInt(paramValue.value) < 30) paramValue.value = '150';
      paramValue.min = '10';
      if (paramUnitLabel) paramUnitLabel.textContent = 'ký tự';
      paramCustomDelim.classList.add('hidden');
    } else if (mode === 'delimiters') {
      paramContainer.classList.remove('hidden');
      paramLabel.textContent = '2. Ký tự phân cách tùy chỉnh';
      paramRangeWrapper.classList.add('hidden');
      paramCustomDelim.classList.remove('hidden');
      if (!paramCustomDelim.value) paramCustomDelim.value = '.';
    } else if (mode === 'commas') {
      paramContainer.classList.add('hidden');
    }
    triggerProcess();
  }

  splitMode.addEventListener('change', updateParamUI);

  // Common Vietnamese abbreviations to avoid splitting falsely
  const abbreviations = [
    'TP.HCM', 'Tp.HCM', 'TP.HN', 'Tp.HN', 'v.v.', 'v.v', 'ThS.', 'TS.', 'PGS.', 'GS.',
    'BS.', 'KTS.', 'Mr.', 'Mrs.', 'Ms.', 'Dr.', 'Prof.', 'St.', 'e.g.', 'i.e.', 'vs.',
    'No.', 'no.', 'Co.', 'Ltd.', 'Inc.', 'Corp.', 'Jan.', 'Feb.', 'Mar.', 'Apr.', 'Aug.',
    'Sept.', 'Oct.', 'Nov.', 'Dec.'
  ];

  // Helper: Protect abbreviations and numbers
  function protectTokens(text) {
    let protectedText = text;
    const map = new Map();
    let counter = 0;

    // Protect abbreviations if smart mode is enabled
    if (optSmartAbbrev.checked) {
      abbreviations.forEach(abbr => {
        const regex = new RegExp(abbr.replace(/\./g, '\\.'), 'gi');
        protectedText = protectedText.replace(regex, (match) => {
          const placeholder = `___ABBR_${counter++}___`;
          map.set(placeholder, match);
          return placeholder;
        });
      });

      // Protect decimal numbers like 3.14 or 1.000.000
      protectedText = protectedText.replace(/(\d+)\.(\d+)/g, (match) => {
        const placeholder = `___NUM_${counter++}___`;
        map.set(placeholder, match);
        return placeholder;
      });
    }

    return { protectedText, map };
  }

  function restoreTokens(text, map) {
    let restored = text;
    map.forEach((value, key) => {
      restored = restored.split(key).join(value);
    });
    return restored;
  }

  // Vietnamese Sentence Splitter
  function splitIntoSentences(text) {
    if (!text.trim()) return [];
    
    const { protectedText, map } = protectTokens(text);

    // Split at . ! ? … followed by whitespace, quotes or end of line
    // Regex matches sentence terminator + optional closing quotes/parentheses + lookahead for space or end
    const regex = /([^.!?…]+[.!?…]+["'”’»\)]*)(\s+|$)/g;
    const sentences = [];
    let match;
    let lastIndex = 0;

    while ((match = regex.exec(protectedText)) !== null) {
      let sentence = match[1].trim();
      if (sentence) {
        sentences.push(restoreTokens(sentence, map));
      }
      lastIndex = regex.lastIndex;
    }

    // Capture remaining text if any
    if (lastIndex < protectedText.length) {
      const remaining = protectedText.slice(lastIndex).trim();
      if (remaining) {
        sentences.push(restoreTokens(remaining, map));
      }
    }

    return sentences.filter(s => s.length > 0);
  }

  // Split by Clauses (Commas, Semicolons, Colons, Periods)
  function splitByClauses(text) {
    if (!text.trim()) return [];
    const { protectedText, map } = protectTokens(text);
    
    // Split on , ; : . ! ? … \n
    const regex = /([^,;:!?.…\n]+[,;:!?.…]*)/g;
    const clauses = [];
    let match;

    while ((match = regex.exec(protectedText)) !== null) {
      let part = match[1].trim();
      if (part) {
        clauses.push(restoreTokens(part, map));
      }
    }
    return clauses.filter(c => c.length > 0);
  }

  // Helper: Count words/syllables in Vietnamese accurately, treating hyphens between letters/numbers as word separators (e.g. Dơ-rúp-ba-ven -> 4 words)
  function countWords(str) {
    if (!str || !str.trim()) return 0;
    const replaced = str.replace(/(?<=[\p{L}\p{N}])-(?=[\p{L}\p{N}])/gu, ' ');
    const words = replaced.match(/[\p{L}\p{N}]+/gu);
    return words ? words.length : 0;
  }

  // Hierarchical pause keyword weights for natural Vietnamese sentence splitting
  const PAUSE_KEYWORDS = {
    // Level 1: Major Coordinate & Subordinate Conjunctions
    'và': 100, 'hoặc': 100, 'hay': 90, 'nhưng': 100, 'mà': 90, 'song': 100,
    'nên': 100, 'cho nên': 100, 'bởi vậy': 100, 'vì thế': 100, 'do đó': 100,
    'tuy nhiên': 100, 'đồng thời': 95, 'mặt khác': 95,
    // Level 2: Cause, Condition, Purpose, Time clauses
    'vì': 85, 'bởi vì': 90, 'tại vì': 90, 'do': 80,
    'nếu': 85, 'hễ': 85, 'giá như': 85, 'dù': 85, 'mặc dù': 90, 'tuy': 85,
    'để': 90, 'nhằm': 90,
    'khi': 85, 'trong khi': 90, 'sau khi': 90, 'trước khi': 90,
    // Level 3: Reporting & Discourse markers
    'rằng': 75, 'là': 65, 'thì': 70,
    // Level 4: Prepositional phrases
    'với': 50, 'cùng': 50, 'tại': 50, 'ở': 50, 'trong': 50, 'ngoài': 50,
    'từ': 50, 'đến': 50, 'theo': 55, 'về': 50
  };

  // Dangling prepositions / conjunctions that should not be left at the end of a chunk
  const DANGLING_END_WORDS = new Set([
    'và', 'hoặc', 'nhưng', 'mà', 'nên', 'vì', 'do', 'để', 'cho', 'với', 'trong', 'ngoài', 'ở', 'tại', 'của',
    'các', 'những', 'mọi', 'từng', 'mỗi', 'nếu', 'hễ', 'thì', 'rằng', 'là', 'như', 'bởi', 'ông', 'bà', 'anh', 'chị'
  ]);

  function getWordPauseScore(word) {
    if (!word) return 0;
    const clean = word.toLowerCase().replace(/[^\p{L}]/gu, '');
    return PAUSE_KEYWORDS[clean] || 0;
  }

  function findBestSplitPoint(words, minWords, maxWords) {
    const n = words.length;
    const cumCounts = [0];
    for (let i = 0; i < n; i++) {
      cumCounts.push(cumCounts[i] + countWords(words[i]));
    }
    const totalWords = cumCounts[n];

    let bestIdx = -1;
    let bestScore = -Infinity;

    for (let i = 1; i < n; i++) {
      const leftWords = cumCounts[i];
      if (leftWords > maxWords) break;

      const nextWord = words[i];
      const prevWord = words[i - 1];

      const prevClean = prevWord.toLowerCase().replace(/[^\p{L}]/gu, '');
      if (DANGLING_END_WORDS.has(prevClean)) {
        continue;
      }

      const kwScore = getWordPauseScore(nextWord);
      const center = totalWords / 2;
      const distFromCenter = Math.abs(leftWords - center);
      const balanceScore = 50 - (distFromCenter * 3);
      const minPenalty = leftWords < minWords ? -100 : 0;

      const score = kwScore * 2 + balanceScore + minPenalty;

      if (score > bestScore) {
        bestScore = score;
        bestIdx = i;
      }
    }

    if (bestIdx === -1) {
      let closestDist = Infinity;
      for (let i = 1; i < n; i++) {
        const leftWords = cumCounts[i];
        if (leftWords > maxWords) break;
        const prevClean = words[i - 1].toLowerCase().replace(/[^\p{L}]/gu, '');
        if (!DANGLING_END_WORDS.has(prevClean)) {
          const dist = Math.abs(leftWords - totalWords / 2);
          if (dist < closestDist) {
            closestDist = dist;
            bestIdx = i;
          }
        }
      }
      if (bestIdx === -1) {
        for (let i = 1; i < n; i++) {
          if (cumCounts[i] <= maxWords) bestIdx = i;
          else break;
        }
        if (bestIdx === -1) bestIdx = 1;
      }
    }

    return bestIdx;
  }

  // Helper: Split single oversized clause naturally at grammatical pause points
  function splitLongClause(clause, minWords, maxWords) {
    if (countWords(clause) <= maxWords) {
      return [clause];
    }

    const words = clause.split(/\s+/).filter(Boolean);
    if (words.length <= 1) return [clause];

    const splitIdx = findBestSplitPoint(words, minWords, maxWords);
    const part1 = words.slice(0, splitIdx).join(' ');
    const part2 = words.slice(splitIdx).join(' ');

    const res = [];
    if (countWords(part1) > maxWords) {
      res.push(...splitLongClause(part1, minWords, maxWords));
    } else {
      res.push(part1);
    }

    if (countWords(part2) > maxWords) {
      res.push(...splitLongClause(part2, minWords, maxWords));
    } else {
      res.push(part2);
    }

    return res;
  }

  // Split by Word Limit with Smart Boundary Preservation and Minimum Word Threshold
  function splitByWordCount(text, minWords, maxWords) {
    return splitByWordsAndPunctuation(text, minWords, maxWords, true);
  }

  // Split by Word Limit while respecting punctuation boundaries (. ! ? … ; : ,) and minWords
  function splitByWordsAndPunctuation(text, minWords, maxWords, includeCommas = true) {
    if (!text.trim()) return [];
    minWords = Math.max(1, parseInt(minWords) || 1);
    maxWords = Math.max(minWords, parseInt(maxWords) || 25);

    // Splitting pattern into natural grammatical breath units
    const regex = includeCommas
      ? /([^.!?…;:,\n]+[.!?…;:,\n]*["'”’»\)]*)(\s+|$)/g
      : /([^.!?…;:\n]+[.!?…;:\n]*["'”’»\)]*)(\s+|$)/g;

    const rawClauses = [];
    let match;
    while ((match = regex.exec(text)) !== null) {
      const c = match[1].trim();
      if (c) rawClauses.push(c);
    }

    const clauses = [];
    rawClauses.forEach(rc => {
      const cnt = countWords(rc);
      if (cnt > maxWords) {
        clauses.push(...splitLongClause(rc, minWords, maxWords));
      } else {
        clauses.push(rc);
      }
    });

    const n = clauses.length;
    if (n === 0) return [];

    const clauseWordCounts = clauses.map(c => countWords(c));

    // DP table: find the global optimal partition minimizing penalty with hard max constraint
    const dp = new Array(n + 1).fill(Infinity);
    const nextSplit = new Array(n + 1).fill(-1);

    dp[n] = 0;

    for (let i = n - 1; i >= 0; i--) {
      let currentWords = 0;
      for (let j = i; j < n; j++) {
        currentWords += clauseWordCounts[j];

        // HARD CONSTRAINT: STRICTLY CANNOT EXCEED maxWords
        if (currentWords > maxWords) {
          break;
        }

        // Penalty function:
        let penalty = 0;
        if (currentWords < minWords) {
          const shortage = minWords - currentWords;
          penalty = 1000 * (shortage * shortage);
        } else {
          const target = Math.min(maxWords, minWords + Math.floor((maxWords - minWords) * 0.7));
          const diff = Math.abs(currentWords - target);
          penalty = diff * diff;
        }

        const totalCost = penalty + dp[j + 1];
        if (totalCost < dp[i]) {
          dp[i] = totalCost;
          nextSplit[i] = j + 1;
        }
      }
    }

    // Reconstruct chunks
    const chunks = [];
    let curr = 0;
    while (curr < n) {
      let next = nextSplit[curr];
      if (next === -1 || next <= curr) {
        next = curr + 1;
      }
      const chunkText = clauses.slice(curr, next).join(' ');
      chunks.push(chunkText);
      curr = next;
    }

    // Final validation: Safe merge for any under-minWords segment ONLY IF it stays <= maxWords
    const finalChunks = [];
    for (let i = 0; i < chunks.length; i++) {
      const c = chunks[i];
      const cnt = countWords(c);
      if (cnt < minWords && finalChunks.length > 0) {
        const prev = finalChunks[finalChunks.length - 1];
        if (countWords(prev) + cnt <= maxWords) {
          finalChunks[finalChunks.length - 1] = prev + ' ' + c;
        } else {
          finalChunks.push(c);
        }
      } else {
        finalChunks.push(c);
      }
    }

    return finalChunks.filter(c => c.trim().length > 0);
  }

  // Parse single or multiple custom delimiters intelligently (e.g. "|,|.|" or "| , ." or ".,;" or "---, ###" or "\n")
  function parseCustomDelimiters(input, text = '') {
    if (!input || !input.trim()) return ['.'];
    const raw = input.trim();

    // 1. Literal exact multi-character match in text (e.g. "---", "###", " | ")
    if (raw.length > 1 && text && text.includes(raw)) {
      return [raw];
    }

    // 2. Handle escape characters \n, \t
    if (raw === '\\n') return ['\n'];
    if (raw === '\\t') return ['\t'];

    // 3. If user typed regex character set like "[|.,]"
    const bracketMatch = raw.match(/^\[(.*)\]$/);
    if (bracketMatch) {
      return Array.from(new Set(bracketMatch[1].split(''))).filter(Boolean);
    }

    // 4. Clean tokens (replace \n, \t)
    const cleanTokens = raw.replace(/\\n/g, '\n').replace(/\\t/g, '\t');

    // 5. Check if user separated multi-char words by comma/pipe/space (e.g. "---, ###, === ")
    const commaSeparated = cleanTokens.split(/[\s,;|]+/).filter(Boolean);
    if (commaSeparated.length > 1 && commaSeparated.some(t => t.length > 1)) {
      return commaSeparated;
    }

    // 6. If user typed multiple symbols/characters (e.g. "|,|.|" or "| , ." or ".,;" or "|;.!,"):
    const charSet = new Set();
    for (let char of cleanTokens) {
      if (char !== ' ' && char !== '\t') {
        charSet.add(char);
      }
    }
    const extractedChars = Array.from(charSet);
    if (extractedChars.length > 1) {
      return extractedChars;
    }

    return [raw];
  }

  // Split by Custom Delimiters (Single or Multiple)
  function splitByCustomDelimiters(text, inputDelim) {
    if (!text) return [];
    const delims = parseCustomDelimiters(inputDelim, text);

    // Sort by length descending (so "---" is checked before "-")
    const sorted = [...delims].sort((a, b) => b.length - a.length);
    const regexPattern = sorted.map(d => {
      if (d === '\n') return '\\n';
      if (d === '\t') return '\\t';
      return escapeRegExp(d);
    }).join('|');

    const regex = new RegExp(regexPattern, 'g');
    return text.split(regex).map(s => s.trim()).filter(s => s.length > 0);
  }

  // Clean & Format Text
  function cleanText(text) {
    if (!optCleanSpaces.checked) return text;
    return text
      // Normalize spacing before punctuation: "từ , khác ." => "từ, khác."
      .replace(/\s+([,.;:!?])/g, '$1')
      // Collapse multiple spaces into one
      .replace(/[ \t]+/g, ' ')
      .trim();
  }

  function ensurePunctuationSpacing(text) {
    if (!optCleanSpaces.checked) return text;
    return text
      .replace(/([,;:!?])([A-Za-zÀ-ỹ])/g, '$1 $2')
      .replace(/(\.)([A-ZÀ-Ỹ])/g, '$1 $2');
  }

  // Helper: Convert hyphenated words to space-separated words (e.g. Dơ-rúp-ba-ven -> Dơ rúp ba ven)
  function convertHyphensToSpaces(text) {
    if (!optRemoveHyphens || !optRemoveHyphens.checked) return text;
    return text.replace(/(?<=[\p{L}])-(?=[\p{L}])/gu, ' ');
  }

  // Capitalize First Letter
  function capitalizeFirst(text) {
    if (!optCapitalize.checked || !text) return text;
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  // Normalize Ending Period: Ensure each chunk ends with '.' (replace other trailing punctuation with '.')
  function normalizeEndingPeriod(text) {
    if (!optEndingPeriod || !optEndingPeriod.checked || !text || !text.trim()) return text;
    let str = text.trim();

    // Check closing quotes/brackets at the end: e.g., '“', '”', '"', ')', ']'
    const trailingQuoteMatch = str.match(/^(.*?)(([”"'\)\]»]+))$/);
    if (trailingQuoteMatch) {
      let mainText = trailingQuoteMatch[1].trim();
      let quotes = trailingQuoteMatch[2];
      mainText = mainText.replace(/[.,;:!?…~–—\-\s]+$/u, '');
      if (mainText.length > 0) {
        return `${mainText}.${quotes}`;
      }
      return `${mainText}${quotes}`;
    }

    // Regular text: strip any trailing punctuation/whitespace and add '.'
    str = str.replace(/[.,;:!?…~–—\-\s]+$/u, '');
    if (str.length > 0) {
      return str + '.';
    }
    return text;
  }

  // Apply Prefix Formatting
  function applyPrefix(chunks) {
    const style = prefixStyle.value;
    return chunks.map((chunk, index) => {
      let formatted = chunk;
      const num = index + 1;

    if (style === 'literal_newline') {
        formatted = `\\n ${chunk}`;
      } else if (style === 'slash_n') {
        formatted = `\\n${chunk}`;
      } else if (style === 'newline') {
        formatted = `\n${chunk}`;
      } else if (style === 'number_dot') {
        formatted = `${num}. ${chunk}`;
      } else if (style === 'number_bracket') {
        formatted = `[${num}] ${chunk}`;
      } else if (style === 'paragraph_label') {
        formatted = `Đoạn ${num}: ${chunk}`;
      } else if (style === 'part_label') {
        formatted = `Phần ${num} - ${chunk}`;
      } else if (style === 'dash') {
        formatted = `- ${chunk}`;
      } else if (style === 'bullet') {
        formatted = `• ${chunk}`;
      } else if (style === 'arrow') {
        formatted = `👉 ${chunk}`;
      }

      return formatted;
    });
  }

    // Main Processing Function
  function processText() {
    let raw = inputText.value;
    if (!raw.trim()) {
      outputText.value = '';
      currentOutputChunks = [];
      renderOutputLines([]);
      if (fullscreenModal && !fullscreenModal.classList.contains('hidden')) {
        renderModalLines([]);
      }
      updateStats(0);
      return;
    }

    // Apply dictionary replacements
    raw = applyDictionaryReplacements(raw);

    const { protectedText, map } = protectTokens(raw);
    let cleaned = ensurePunctuationSpacing(protectedText);
    cleaned = convertHyphensToSpaces(cleaned);
    cleaned = cleanText(cleaned);

    const mode = splitMode.value;
    let chunks = [];

    if (mode === 'words_punct') {
      const minWords = Math.max(1, parseInt(paramMinWords ? paramMinWords.value : 10) || 1);
      const maxWords = Math.max(minWords, parseInt(paramValue.value) || 25);
      const includeCommas = optBreakCommas ? optBreakCommas.checked : true;
      chunks = splitByWordsAndPunctuation(cleaned, minWords, maxWords, includeCommas).map(c => restoreTokens(c, map));
    } else if (mode === 'sentences') {
      const regex = /([^.!?…]+[.!?…]+["'”’»\)]*)(\s+|$)/g;
      const sentences = [];
      let match;
      let lastIndex = 0;
      while ((match = regex.exec(cleaned)) !== null) {
        let sentence = match[1].trim();
        if (sentence) sentences.push(restoreTokens(sentence, map));
        lastIndex = regex.lastIndex;
      }
      if (lastIndex < cleaned.length) {
        const remaining = cleaned.slice(lastIndex).trim();
        if (remaining) sentences.push(restoreTokens(remaining, map));
      }
      const groupSize = Math.max(1, parseInt(paramValue.value) || 1);
      for (let i = 0; i < sentences.length; i += groupSize) {
        chunks.push(sentences.slice(i, i + groupSize).join(' '));
      }
    } else if (mode === 'words') {
      const minWords = Math.max(1, parseInt(paramMinWords ? paramMinWords.value : 10) || 1);
      const maxWords = Math.max(minWords, parseInt(paramValue.value) || 30);
      chunks = splitByWordCount(cleaned, minWords, maxWords).map(c => restoreTokens(c, map));
    } else if (mode === 'chars') {
      const maxChars = Math.max(10, parseInt(paramValue.value) || 150);
      chunks = splitByCharCount(cleaned, maxChars).map(c => restoreTokens(c, map));
    } else if (mode === 'delimiters') {
      const delim = paramCustomDelim.value || '.';
      chunks = splitByCustomDelimiters(cleaned, delim).map(s => restoreTokens(s.trim(), map)).filter(s => s.length > 0);
    } else if (mode === 'commas') {
      const regex = /([^,;:!?.…\n]+[,;:!?.…]*)/g;
      const clauses = [];
      let match;
      while ((match = regex.exec(cleaned)) !== null) {
        let part = match[1].trim();
        if (part) clauses.push(restoreTokens(part, map));
      }
      chunks = clauses;
    }

    // Process chunk contents (convert hyphens, clean, capitalize, normalize ending period, remove empty)
    chunks = chunks
      .map(c => convertHyphensToSpaces(c))
      .map(c => cleanText(c))
      .map(c => capitalizeFirst(c))
      .map(c => normalizeEndingPeriod(c));

    if (optRemoveEmpty.checked) {
      chunks = chunks.filter(c => c.trim().length > 0);
    }

    // Apply prefix / numbering
    chunks = applyPrefix(chunks);

    // Apply line break separator
    const lineStyle = linebreakStyle.value;
    let separator = '\n\n';
    if (lineStyle === 'single') separator = '\n';
    else if (lineStyle === 'dash') separator = '\n\n---\n\n';
    else if (lineStyle === 'numbered_pipe') separator = ' | ';

    outputText.value = chunks.join(separator);
    currentOutputChunks = chunks;
    renderOutputLines(chunks);
    if (fullscreenModal && !fullscreenModal.classList.contains('hidden')) {
      renderModalLines(chunks);
    }
    updateStats(chunks.length);
  }

  // Update Counters & Stats
  function updateStats(outputParagraphCount = 0) {
    const inVal = inputText.value;
    const outVal = outputText.value;

    // Input stats
    inChars.textContent = inVal.length.toLocaleString('vi-VN');
    inWords.textContent = countWords(inVal).toLocaleString('vi-VN');
    const inParasCount = inVal.trim() ? inVal.trim().split(/\n+/).length : 0;
    inParagraphs.textContent = inParasCount.toLocaleString('vi-VN');

    // Output stats
    outChars.textContent = outVal.length.toLocaleString('vi-VN');
    outWords.textContent = countWords(outVal).toLocaleString('vi-VN');
    outParagraphs.textContent = outputParagraphCount.toLocaleString('vi-VN');
  }

  // Render Output Lines List with Copy Buttons
  function renderOutputLines(chunks) {
    if (!outputLinesList || !outputLinesEmpty) return;
    if (!chunks || chunks.length === 0) {
      outputLinesList.innerHTML = '';
      outputLinesEmpty.classList.remove('hidden');
      return;
    }

    outputLinesEmpty.classList.add('hidden');
    outputLinesList.innerHTML = chunks.map((chunk, index) => {
      const wCount = countWords(chunk);
      return `
        <div class="group relative bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500/60 rounded-xl p-3 shadow-2xs hover:shadow-xs transition flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div class="flex items-start gap-2.5 flex-1 min-w-0">
            <span class="inline-flex items-center justify-center shrink-0 min-w-[28px] h-5.5 px-1.5 bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 text-[11px] font-bold rounded-md font-mono mt-0.5 select-none">#${index + 1}</span>
            <p class="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed break-words font-sans flex-1 select-all">${escapeHtml(chunk)}</p>
          </div>
          <div class="flex items-center justify-between sm:justify-end gap-2.5 shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-100 dark:border-slate-800/80">
            <span class="text-[11px] text-slate-400 dark:text-slate-500 font-medium whitespace-nowrap">${wCount} từ</span>
            <button type="button" class="btn-copy-line inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 hover:bg-indigo-100 dark:bg-slate-800 dark:hover:bg-slate-700 transition active:scale-95 cursor-pointer" data-chunk-index="${index}" title="Sao chép riêng dòng #${index + 1}">
              <i data-lucide="copy" class="w-3.5 h-3.5"></i>
              <span>Copy</span>
            </button>
          </div>
        </div>
      `;
    }).join('');

    if (window.lucide) lucide.createIcons();
  }

  // Render Fullscreen Modal Paragraph Cards with Copy Buttons
  function renderModalLines(chunks) {
    const modalLinesContainer = document.getElementById('modal-lines-container');
    if (!modalLinesContainer) return;
    if (!chunks || chunks.length === 0) {
      modalLinesContainer.innerHTML = '<div class="p-8 text-center text-slate-400 text-sm">Chưa có kết quả chia đoạn.</div>';
      return;
    }

    modalLinesContainer.innerHTML = chunks.map((chunk, index) => {
      const wCount = countWords(chunk);
      return `
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 shadow-xs hover:border-indigo-400 dark:hover:border-indigo-500/60 transition">
          <div class="flex items-center justify-between gap-3 mb-2.5 pb-2 border-b border-slate-100 dark:border-slate-800">
            <span class="inline-flex items-center px-2 py-0.5 bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 text-xs font-bold rounded font-mono">Đoạn #${index + 1} (${wCount} từ)</span>
            <button type="button" class="btn-copy-modal-line inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition active:scale-95 shadow-2xs cursor-pointer" data-chunk-index="${index}" title="Sao chép riêng đoạn này">
              <i data-lucide="copy" class="w-3.5 h-3.5"></i>
              <span>Sao chép đoạn</span>
            </button>
          </div>
          <p class="modal-paragraph-text text-slate-800 dark:text-slate-100 leading-relaxed break-words font-sans transition-all select-all" style="font-size: ${currentModalFontSize}px">${escapeHtml(chunk)}</p>
        </div>
      `;
    }).join('');

    if (window.lucide) lucide.createIcons();
  }

  // Handle 1-click Line Copy
  async function copyTextToClipboard(text, btnElement, successLabel = 'Đã chép!') {
    try {
      await navigator.clipboard.writeText(text);
      if (btnElement) {
        const originalContent = btnElement.innerHTML;
        btnElement.innerHTML = `<i data-lucide="check" class="w-3.5 h-3.5 text-emerald-500"></i><span class="text-emerald-600 dark:text-emerald-400 font-bold">${successLabel}</span>`;
        if (window.lucide) lucide.createIcons();
        setTimeout(() => {
          btnElement.innerHTML = originalContent;
          if (window.lucide) lucide.createIcons();
        }, 1500);
      }
      return true;
    } catch (err) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      if (btnElement) {
        const originalContent = btnElement.innerHTML;
        btnElement.innerHTML = `<i data-lucide="check" class="w-3.5 h-3.5 text-emerald-500"></i><span class="text-emerald-600 dark:text-emerald-400 font-bold">${successLabel}</span>`;
        if (window.lucide) lucide.createIcons();
        setTimeout(() => {
          btnElement.innerHTML = originalContent;
          if (window.lucide) lucide.createIcons();
        }, 1500);
      }
      return true;
    }
  }

  // Event Delegation for Line Copy Buttons
  if (outputLinesList) {
    outputLinesList.addEventListener('click', async (e) => {
      const btn = e.target.closest('.btn-copy-line');
      if (!btn) return;
      const idx = parseInt(btn.getAttribute('data-chunk-index'));
      if (isNaN(idx) || !currentOutputChunks[idx]) return;
      const textToCopy = currentOutputChunks[idx];
      await copyTextToClipboard(textToCopy, btn, 'Đã copy!');
      showToast(`Đã sao chép dòng #${idx + 1}!`);
    });
  }

  // Output View Switcher (Toàn văn vs Từng dòng)
  function setOutputViewMode(mode) {
    if (!viewModeText || !viewModeLines || !outputText || !outputLinesContainer) return;
    if (mode === 'lines') {
      viewModeLines.classList.add('bg-white', 'dark:bg-slate-700', 'text-indigo-600', 'dark:text-indigo-400', 'shadow-xs');
      viewModeLines.classList.remove('text-slate-600', 'dark:text-slate-400');
      viewModeText.classList.remove('bg-white', 'dark:bg-slate-700', 'text-indigo-600', 'dark:text-indigo-400', 'shadow-xs');
      viewModeText.classList.add('text-slate-600', 'dark:text-slate-400');

      outputText.classList.add('hidden');
      outputLinesContainer.classList.remove('hidden');
    } else {
      viewModeText.classList.add('bg-white', 'dark:bg-slate-700', 'text-indigo-600', 'dark:text-indigo-400', 'shadow-xs');
      viewModeText.classList.remove('text-slate-600', 'dark:text-slate-400');
      viewModeLines.classList.remove('bg-white', 'dark:bg-slate-700', 'text-indigo-600', 'dark:text-indigo-400', 'shadow-xs');
      viewModeLines.classList.add('text-slate-600', 'dark:text-slate-400');

      outputText.classList.remove('hidden');
      outputLinesContainer.classList.add('hidden');
    }
  }

  if (viewModeText) viewModeText.addEventListener('click', () => setOutputViewMode('text'));
  if (viewModeLines) viewModeLines.addEventListener('click', () => setOutputViewMode('lines'));

  function triggerProcess() {
    if (liveUpdate.checked) {
      processText();
    }
  }

  // Show Toast
  function showToast(msg) {
    toastMessage.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 2500);
  }

  // Event Listeners for inputs
  let debounceTimeout;
  inputText.addEventListener('input', () => {
    clearTimeout(debounceTimeout);
    debounceTimeout = setTimeout(() => {
      triggerProcess();
    }, 150);
  });

  if (paramMinWords) paramMinWords.addEventListener('input', triggerProcess);
  paramValue.addEventListener('input', triggerProcess);
  paramCustomDelim.addEventListener('input', triggerProcess);
  linebreakStyle.addEventListener('change', triggerProcess);
  prefixStyle.addEventListener('change', triggerProcess);
  if (optEnableDict) optEnableDict.addEventListener('change', triggerProcess);
  
  function syncMatchCase(isChecked) {
    if (optMatchCase) optMatchCase.checked = isChecked;
    if (dictMatchCaseToggle) dictMatchCaseToggle.checked = isChecked;
    localStorage.setItem('text_splitter_match_case', isChecked ? 'true' : 'false');
    triggerProcess();
  }

  if (optMatchCase) {
    optMatchCase.addEventListener('change', (e) => syncMatchCase(e.target.checked));
  }
  if (dictMatchCaseToggle) {
    dictMatchCaseToggle.addEventListener('change', (e) => syncMatchCase(e.target.checked));
  }

  if (optRemoveHyphens) optRemoveHyphens.addEventListener('change', triggerProcess);
  if (optBreakCommas) optBreakCommas.addEventListener('change', triggerProcess);
  if (optEndingPeriod) optEndingPeriod.addEventListener('change', triggerProcess);
  optCleanSpaces.addEventListener('change', triggerProcess);
  optCapitalize.addEventListener('change', triggerProcess);
  optRemoveEmpty.addEventListener('change', triggerProcess);
  optSmartAbbrev.addEventListener('change', triggerProcess);

  btnProcessManual.addEventListener('click', processText);

  // Load Sample
  btnLoadSample.addEventListener('click', () => {
    inputText.value = sampleText;
    processText();
    showToast('Đã tải đoạn văn bản mẫu tiếng Việt!');
  });

  // Copy to Clipboard
  btnCopy.addEventListener('click', async () => {
    if (!outputText.value) {
      showToast('Không có nội dung kết quả để sao chép!');
      return;
    }
    try {
      await navigator.clipboard.writeText(outputText.value);
      copyBtnText.textContent = 'Đã sao chép!';
      showToast('Đã sao chép toàn bộ kết quả vào bộ nhớ tạm!');
      setTimeout(() => {
        copyBtnText.textContent = 'Sao chép';
      }, 2000);
    } catch (err) {
      outputText.select();
      document.execCommand('copy');
      showToast('Đã sao chép thành công!');
    }
  });

  // Download .txt file
  btnDownload.addEventListener('click', () => {
    if (!outputText.value) {
      showToast('Không có nội dung để tải về!');
      return;
    }
    const blob = new Blob([outputText.value], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `doan_van_chia_nho_${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Đã tải xuống file văn bản .txt!');
  });

  // Clear
  btnClear.addEventListener('click', () => {
    inputText.value = '';
    outputText.value = '';
    updateStats(0);
    showToast('Đã xóa toàn bộ nội dung!');
  });

  // Paste from clipboard
  btnPaste.addEventListener('click', async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        inputText.value = text;
        processText();
        showToast('Đã dán văn bản từ bộ nhớ tạm!');
      } else {
        showToast('Bộ nhớ tạm đang trống!');
      }
    } catch (err) {
      showToast('Vui lòng nhấn Ctrl+V hoặc Cmd+V để dán trực tiếp.');
    }
  });

  // Upload file
  btnUpload.addEventListener('click', () => {
    fileInput.click();
  });

  fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      inputText.value = event.target.result;
      processText();
      showToast(`Đã nhập file "${file.name}" thành công!`);
    };
    reader.readAsText(file, 'UTF-8');
    fileInput.value = '';
  });

  // Fullscreen Zoom Modal Elements
  const btnFullscreen = document.getElementById('btn-fullscreen');
  const fullscreenModal = document.getElementById('fullscreen-modal');
  const modalContent = document.getElementById('modal-content');
  const modalLinesContainer = document.getElementById('modal-lines-container');
  const modalViewLines = document.getElementById('modal-view-lines');
  const modalViewText = document.getElementById('modal-view-text');
  const modalBtnClose = document.getElementById('modal-btn-close');
  const modalBtnCopy = document.getElementById('modal-btn-copy');
  const modalCopyText = document.getElementById('modal-copy-text');
  const modalBtnDownload = document.getElementById('modal-btn-download');
  const modalFontIncrease = document.getElementById('modal-font-increase');
  const modalFontDecrease = document.getElementById('modal-font-decrease');
  const modalFontSizeLabel = document.getElementById('modal-font-size-label');
  const modalChars = document.getElementById('modal-chars');
  const modalWords = document.getElementById('modal-words');
  const modalParagraphs = document.getElementById('modal-paragraphs');

  let currentModalFontSize = 18;

  function updateModalFontSize() {
    if (modalContent) modalContent.style.fontSize = `${currentModalFontSize}px`;
    if (modalFontSizeLabel) modalFontSizeLabel.textContent = `${currentModalFontSize}px`;
    const pEls = document.querySelectorAll('.modal-paragraph-text');
    pEls.forEach(p => p.style.fontSize = `${currentModalFontSize}px`);
  }

  function setModalViewMode(mode) {
    if (mode === 'text') {
      if (modalViewText) {
        modalViewText.classList.add('bg-white', 'dark:bg-slate-700', 'text-indigo-600', 'dark:text-indigo-400', 'shadow-xs');
        modalViewText.classList.remove('text-slate-600', 'dark:text-slate-400');
      }
      if (modalViewLines) {
        modalViewLines.classList.remove('bg-white', 'dark:bg-slate-700', 'text-indigo-600', 'dark:text-indigo-400', 'shadow-xs');
        modalViewLines.classList.add('text-slate-600', 'dark:text-slate-400');
      }
      if (modalContent) modalContent.classList.remove('hidden');
      if (modalLinesContainer) modalLinesContainer.classList.add('hidden');
    } else {
      if (modalViewLines) {
        modalViewLines.classList.add('bg-white', 'dark:bg-slate-700', 'text-indigo-600', 'dark:text-indigo-400', 'shadow-xs');
        modalViewLines.classList.remove('text-slate-600', 'dark:text-slate-400');
      }
      if (modalViewText) {
        modalViewText.classList.remove('bg-white', 'dark:bg-slate-700', 'text-indigo-600', 'dark:text-indigo-400', 'shadow-xs');
        modalViewText.classList.add('text-slate-600', 'dark:text-slate-400');
      }
      if (modalContent) modalContent.classList.add('hidden');
      if (modalLinesContainer) modalLinesContainer.classList.remove('hidden');
    }
  }

  if (modalViewLines) modalViewLines.addEventListener('click', () => setModalViewMode('lines'));
  if (modalViewText) modalViewText.addEventListener('click', () => setModalViewMode('text'));

  // Event Delegation for Modal Line Copy Buttons
  if (modalLinesContainer) {
    modalLinesContainer.addEventListener('click', async (e) => {
      const btn = e.target.closest('.btn-copy-modal-line');
      if (!btn) return;
      const idx = parseInt(btn.getAttribute('data-chunk-index'));
      if (isNaN(idx) || !currentOutputChunks[idx]) return;
      const textToCopy = currentOutputChunks[idx];
      await copyTextToClipboard(textToCopy, btn, 'Đã chép!');
      showToast(`Đã sao chép đoạn #${idx + 1}!`);
    });
  }

  function openFullscreenModal() {
    if (!outputText.value.trim()) {
      showToast('Chưa có nội dung kết quả để phóng to!');
      return;
    }
    modalContent.textContent = outputText.value;
    renderModalLines(currentOutputChunks);
    modalChars.textContent = outChars.textContent;
    modalWords.textContent = outWords.textContent;
    modalParagraphs.textContent = outParagraphs.textContent;
    updateModalFontSize();

    fullscreenModal.classList.remove('hidden');
    setTimeout(() => {
      fullscreenModal.classList.remove('opacity-0');
      fullscreenModal.classList.add('flex', 'opacity-100');
    }, 10);
    document.body.classList.add('overflow-hidden');
    if (window.lucide) {
      lucide.createIcons();
    }
  }

  function closeFullscreenModal() {
    fullscreenModal.classList.remove('opacity-100');
    fullscreenModal.classList.add('opacity-0');
    setTimeout(() => {
      fullscreenModal.classList.add('hidden');
      fullscreenModal.classList.remove('flex');
      document.body.classList.remove('overflow-hidden');
    }, 200);
  }

  if (btnFullscreen) btnFullscreen.addEventListener('click', openFullscreenModal);
  if (modalBtnClose) modalBtnClose.addEventListener('click', closeFullscreenModal);

  if (fullscreenModal) {
    fullscreenModal.addEventListener('click', (e) => {
      if (e.target === fullscreenModal) {
        closeFullscreenModal();
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && fullscreenModal && !fullscreenModal.classList.contains('hidden')) {
      closeFullscreenModal();
    }
  });

  if (modalFontIncrease) {
    modalFontIncrease.addEventListener('click', () => {
      if (currentModalFontSize < 36) {
        currentModalFontSize += 2;
        updateModalFontSize();
      }
    });
  }

  if (modalFontDecrease) {
    modalFontDecrease.addEventListener('click', () => {
      if (currentModalFontSize > 12) {
        currentModalFontSize -= 2;
        updateModalFontSize();
      }
    });
  }

  if (modalBtnCopy) {
    modalBtnCopy.addEventListener('click', async () => {
      if (!outputText.value) return;
      try {
        await navigator.clipboard.writeText(outputText.value);
        modalCopyText.textContent = 'Đã sao chép!';
        showToast('Đã sao chép toàn bộ kết quả vào bộ nhớ tạm!');
        setTimeout(() => {
          modalCopyText.textContent = 'Sao chép';
        }, 2000);
      } catch (err) {
        showToast('Đã sao chép thành công!');
      }
    });
  }

  if (modalBtnDownload) {
    modalBtnDownload.addEventListener('click', () => {
      btnDownload.click();
    });
  }

  // Dictionary Modal Events
  if (btnOpenDict) btnOpenDict.addEventListener('click', openDictModal);
  if (dictModalClose) dictModalClose.addEventListener('click', closeDictModal);
  if (dictBtnDone) dictBtnDone.addEventListener('click', closeDictModal);

  if (dictModal) {
    dictModal.addEventListener('click', (e) => {
      if (e.target === dictModal) {
        closeDictModal();
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && dictModal && !dictModal.classList.contains('hidden')) {
      closeDictModal();
    }
  });

  if (dictAddForm) {
    dictAddForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const fromVal = dictInputFrom.value;
      const toVal = dictInputTo.value;
      if (!fromVal || toVal === undefined) return;

      // Check if already exists
      const existingIdx = currentDictionary.findIndex(p => p.from.toLowerCase() === fromVal.toLowerCase());
      if (existingIdx >= 0) {
        currentDictionary[existingIdx].to = toVal;
        showToast(`Đã cập nhật: "${fromVal}" ➔ "${toVal}"`);
      } else {
        currentDictionary.unshift({ from: fromVal, to: toVal });
        showToast(`Đã thêm: "${fromVal}" ➔ "${toVal}"`);
      }

      saveDictionary();
      dictInputFrom.value = '';
      dictInputTo.value = '';
      dictInputFrom.focus();
      renderDictionaryTable(dictSearch ? dictSearch.value : '');
      triggerProcess();
    });
  }

  if (dictSearch) {
    dictSearch.addEventListener('input', () => {
      renderDictionaryTable(dictSearch.value);
    });
  }

  if (dictBtnReset) {
    dictBtnReset.addEventListener('click', () => {
      if (confirm('Khôi phục danh sách từ mặc định ban đầu?')) {
        currentDictionary = [...DEFAULT_DICTIONARY];
        saveDictionary();
        renderDictionaryTable(dictSearch ? dictSearch.value : '');
        triggerProcess();
        showToast('Đã khôi phục bảng từ mặc định!');
      }
    });
  }

  if (dictBtnClear) {
    dictBtnClear.addEventListener('click', () => {
      if (confirm('Bạn có chắc chắn muốn xóa toàn bộ các từ trong bảng?')) {
        currentDictionary = [];
        saveDictionary();
        renderDictionaryTable(dictSearch ? dictSearch.value : '');
        triggerProcess();
        showToast('Đã xóa sạch bảng từ!');
      }
    });
  }

  // Preset Buttons
  presetButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-mode');
      const param = btn.getAttribute('data-param');
      const linebreak = btn.getAttribute('data-linebreak');
      const prefix = btn.getAttribute('data-prefix');

      splitMode.value = mode;
      linebreakStyle.value = linebreak;
      prefixStyle.value = prefix;
      if (param) paramValue.value = param;

      updateParamUI();
      processText();
      showToast(`Đã áp dụng mẫu: ${btn.textContent.trim()}`);
    });
  });

  // Initialize dictionary & settings from localStorage on startup
  loadDictionary();
  const savedMatchCase = localStorage.getItem('text_splitter_match_case');
  if (savedMatchCase !== null) {
    const isMatch = savedMatchCase === 'true';
    if (optMatchCase) optMatchCase.checked = isMatch;
    if (dictMatchCaseToggle) dictMatchCaseToggle.checked = isMatch;
  }

  // Initialize sample on empty first load
  inputText.value = sampleText;
  processText();
});
