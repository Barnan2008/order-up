import { toDateTimeLocalValue } from './dateUtils.js';

const SMALL_TALK_RE = new RegExp(
  [
    '^(hi+|hello+|hey+|heyy+|yo+|hola|gm|gn|sup)\\b[!.,\\s]*$',
    '^(good\\s+(morning|afternoon|evening|night))[!.,\\s]*$',
    '^(thanks?|thank\\s+you|ty|thx|tysm)(\\s+(so\\s+much|everyone|team|all|guys|bro|man))?[!.,\\s]*$',
    '^(ok+|okay+|kk+|k|sure|cool|nice|great|awesome|done|noted|got\\s+it|sounds\\s+good|alright|fine|yep+|yup+|yeah+|nope+|no\\s+problem|np|welcome|bye+|see\\s+you|brb|omw|on\\s+my\\s+way|joining\\s+soon)[!.,\\s]*$',
    '^(lol+|lmao+|haha+|hehe+|xd+)[!.,\\s]*$',
    '^<media omitted>$',
  ].join('|'),
  'i'
);

const ASSIGNMENT_VERBS_RE =
  /\b(will|needs?\s+to|has\s+to|have\s+to|should|must|to|can|could|please|pls|plz|is\s+going\s+to|handles?|handling|taking\s+care\s+of|assigned\s+to)\b/i;

const ACTION_HINT_RE =
  /\b(design|create|make|build|book|confirm|draft|prepare|edit|cut|test|finalize|publish|set\s*up|setup|send|share|upload|print|order|buy|arrange|call|email|submit|update|fix|deploy|write|record|post|schedule|check|coordinate|review|finish|complete|handle|manage|collect|deliver|bana\s*do|banao|kar\s*do|karo|bhej\s*do|dekh\s*lo)\b/i;

const WEEKDAYS = {
  sunday: 0,
  sun: 0,
  monday: 1,
  mon: 1,
  tuesday: 2,
  tue: 2,
  tues: 2,
  wednesday: 3,
  wed: 3,
  thursday: 4,
  thu: 4,
  thur: 4,
  thurs: 4,
  friday: 5,
  fri: 5,
  saturday: 6,
  sat: 6,
};

const MONTHS = {
  jan: 0,
  january: 0,
  feb: 1,
  february: 1,
  mar: 2,
  march: 2,
  apr: 3,
  april: 3,
  may: 4,
  jun: 5,
  june: 5,
  jul: 6,
  july: 6,
  aug: 7,
  august: 7,
  sep: 8,
  sept: 8,
  september: 8,
  oct: 9,
  october: 9,
  nov: 10,
  november: 10,
  dec: 11,
  december: 11,
};

const STOP_WORDS = new Set([
  'the',
  'a',
  'an',
  'and',
  'or',
  'for',
  'to',
  'of',
  'in',
  'on',
  'at',
  'by',
  'with',
  'from',
  'up',
  'is',
  'are',
  'be',
  'as',
  'it',
  'this',
  'that',
  'all',
  'our',
  'your',
]);

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parseTimestampDate(dayStr, monthStr, yearStr) {
  const day = Number.parseInt(dayStr, 10);
  const month = Number.parseInt(monthStr, 10) - 1;
  let year = yearStr ? Number.parseInt(yearStr, 10) : new Date().getFullYear();
  if (year < 100) year += 2000;
  if (month < 0 || month > 11 || day < 1 || day > 31) return null;
  const parsed = new Date(year, month, day);
  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month ||
    parsed.getDate() !== day
  ) {
    return null;
  }
  return parsed;
}

function stripChatPrefix(rawLine) {
  let line = rawLine.trim();
  let sender = '';
  let referenceDate = null;

  // WhatsApp bracket format: [28/12/26, 10:15 AM] Barnan: message
  const waBracket = line.match(
    /^\[(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{2,4}))?,?\s*\d{1,2}:\d{2}(?::\d{2})?\s*(?:am|pm)?\]\s*([^:]+):\s*(.*)$/i
  );
  if (waBracket) {
    referenceDate = parseTimestampDate(waBracket[1], waBracket[2], waBracket[3]);
    sender = waBracket[4].trim();
    line = waBracket[5].trim();
    return { line, sender, referenceDate };
  }

  // WhatsApp dash format: 28/12/2026, 10:15 pm - Barnan: message
  const waDash = line.match(
    /^(?:(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{2,4}))?,?\s*)?\d{1,2}:\d{2}\s*(?:am|pm)?\s*[-–]\s*([^:]+):\s*(.*)$/i
  );
  if (waDash) {
    if (waDash[1] && waDash[2]) {
      referenceDate = parseTimestampDate(waDash[1], waDash[2], waDash[3]);
    }
    sender = waDash[4].trim();
    line = waDash[5].trim();
    return { line, sender, referenceDate };
  }

  // Discord header-only line: "Barnan — Today at 10:15 PM" or "Barnan [10:15 PM]"
  if (
    /^[^:]{1,40}\s+(?:—|--|-)\s+(?:today|yesterday|\d{1,2}[/.-]\d{1,2})/i.test(line) ||
    /^[^:]{1,40}\s+\[\d{1,2}:\d{2}\s*(?:am|pm)?\]$/i.test(line)
  ) {
    return { line: '', sender: '', referenceDate: null };
  }

  // Simple "Sender: message" format (only if prefix looks like a short name)
  const simpleSender = line.match(/^([A-Za-z][A-Za-z0-9._\s]{1,22}):\s+(.+)$/);
  if (
    simpleSender &&
    !/^(note|todo|task|reminder|update|fyi|urgent|priority|deadline)$/i.test(
      simpleSender[1].trim()
    )
  ) {
    sender = simpleSender[1].trim();
    line = simpleSender[2].trim();
  }

  // Strip leading bullet or numbering
  line = line.replace(/^(?:[-*•]+|\d+[.)])\s+/, '').trim();
  return { line, sender, referenceDate };
}

function isIgnoredLine(text) {
  if (!text) return true;
  const cleaned = text.trim();
  if (cleaned.length < 4) return true;
  if (SMALL_TALK_RE.test(cleaned)) return true;

  if (!/[a-zA-Z0-9]/.test(cleaned)) return true;
  if (cleaned.endsWith('?') && !ASSIGNMENT_VERBS_RE.test(cleaned)) return true;

  if (
    /^(hi+|hello+|hey+|good\s+(morning|afternoon|evening|night)|how\s+are\s+you|what'?s\s+up|anyone\s+free|are\s+you\s+there|see\s+you|have\s+a\s+good|take\s+care)/i.test(
      cleaned
    ) &&
    !ACTION_HINT_RE.test(cleaned)
  ) {
    return true;
  }

  return false;
}

function extractChef(text, chefs) {
  // Always assign the chef explicitly named as doing the task (including @mentions),
  // NEVER blindly assign the message sender.
  const matchedChefs = [];

  for (const chef of chefs) {
    const fullName = String(chef.name || '').trim();
    if (!fullName) continue;
    const firstName = fullName.split(/\s+/)[0];

    const fullRe = new RegExp(`@?\\b${escapeRegExp(fullName)}\\b`, 'i');
    const firstRe =
      firstName.length >= 2
        ? new RegExp(`@?\\b${escapeRegExp(firstName)}\\b`, 'i')
        : null;

    const fullMatch = text.match(fullRe);
    if (fullMatch) {
      matchedChefs.push({ chefId: chef.id, matchedText: fullName });
    } else if (firstRe && firstRe.test(text)) {
      matchedChefs.push({ chefId: chef.id, matchedText: firstName });
    }
  }

  // If ambiguous (multiple different chefs mentioned in one sentence), leave blank!
  if (matchedChefs.length === 1) {
    return matchedChefs[0];
  }

  return { chefId: '', matchedText: '' };
}

function extractPriority(text) {
  const highMatch = text.match(
    /\b(urgent|asap|high\s+priority|critical|immediately|p0|p1|super\s+important)\b/i
  );
  if (highMatch) {
    return { priority: 'HIGH', matchedPhrase: highMatch[0] };
  }

  const lowMatch = text.match(
    /\b(low\s+priority|no\s+rush|whenever|when\s+free|optional|later)\b/i
  );
  if (lowMatch) {
    return { priority: 'LOW', matchedPhrase: lowMatch[0] };
  }

  const medMatch = text.match(/\b(medium\s+priority|normal\s+priority)\b/i);
  if (medMatch) {
    return { priority: 'MEDIUM', matchedPhrase: medMatch[0] };
  }

  return { priority: '', matchedPhrase: '' };
}

function applyOptionalTime(date, text) {
  const timeMatch = text.match(
    /\b(?:at|by)\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b|\b(?:at|by)\s*([01]?\d|2[0-3]):([0-5]\d)\b/i
  );
  if (!timeMatch) {
    date.setHours(23, 59, 0, 0);
    return '';
  }

  if (timeMatch[1]) {
    let hour = Number.parseInt(timeMatch[1], 10);
    const minute = timeMatch[2] ? Number.parseInt(timeMatch[2], 10) : 0;
    const meridiem = timeMatch[3].toLowerCase();
    if (meridiem === 'pm' && hour < 12) hour += 12;
    if (meridiem === 'am' && hour === 12) hour = 0;
    date.setHours(hour, minute, 0, 0);
  } else {
    date.setHours(
      Number.parseInt(timeMatch[4], 10),
      Number.parseInt(timeMatch[5], 10),
      0,
      0
    );
  }
  return timeMatch[0];
}

function extractDeadline(text, referenceDate = null, nowMs = Date.now()) {
  const base = referenceDate ? new Date(referenceDate) : new Date(nowMs);
  const startBase = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  let targetDate = null;
  let matchedPhrase = '';

  const kalTakMatch = text.match(/\bkal\s+tak\b/i);
  const aajTakMatch = text.match(/\baaj\s+tak\b/i);
  const dayAfterMatch = text.match(
    /\b(?:by|before|on|due)?\s*day\s+after\s+tomorrow\b/i
  );
  const tomorrowMatch = text.match(/\b(?:by|before|on|due)?\s*(?:tomorrow|tmrw|tmr)\b/i);
  const todayMatch = text.match(/\b(?:by|before|on|due)?\s*(?:today|tonight|eod)\b/i);
  const inDaysMatch = text.match(/\b(?:in|within)\s+(\d{1,2})\s+days?\b/i);
  const dmyMatch = text.match(
    /\b(?:by|before|on|due)?\s*(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{2,4}))?\b/i
  );
  const monthNameMatch = text.match(
    /\b(?:by|before|on|due)?\s*(\d{1,2})(?:st|nd|rd|th)?\s+(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)(?:\s+(\d{4}))?\b/i
  );
  const weekdayMatch = text.match(
    /\b(?:by|before|on|due|next)?\s*(monday|mon|tuesday|tues?|wednesday|wed|thursday|thurs?|friday|fri|saturday|sat|sunday|sun)\b/i
  );

  if (kalTakMatch) {
    targetDate = new Date(startBase);
    targetDate.setDate(startBase.getDate() + 1);
    matchedPhrase = kalTakMatch[0];
  } else if (aajTakMatch) {
    targetDate = new Date(startBase);
    matchedPhrase = aajTakMatch[0];
  } else if (dayAfterMatch) {
    targetDate = new Date(startBase);
    targetDate.setDate(startBase.getDate() + 2);
    matchedPhrase = dayAfterMatch[0];
  } else if (tomorrowMatch) {
    targetDate = new Date(startBase);
    targetDate.setDate(startBase.getDate() + 1);
    matchedPhrase = tomorrowMatch[0];
  } else if (todayMatch) {
    targetDate = new Date(startBase);
    matchedPhrase = todayMatch[0];
  } else if (inDaysMatch) {
    targetDate = new Date(startBase);
    targetDate.setDate(startBase.getDate() + Number.parseInt(inDaysMatch[1], 10));
    matchedPhrase = inDaysMatch[0];
  } else if (monthNameMatch) {
    const day = Number.parseInt(monthNameMatch[1], 10);
    const month = MONTHS[monthNameMatch[2].toLowerCase()];
    let year = monthNameMatch[3]
      ? Number.parseInt(monthNameMatch[3], 10)
      : startBase.getFullYear();
    const candidate = new Date(year, month, day);
    if (!monthNameMatch[3] && candidate < startBase) {
      year += 1;
    }
    targetDate = new Date(year, month, day);
    matchedPhrase = monthNameMatch[0];
  } else if (dmyMatch) {
    const day = Number.parseInt(dmyMatch[1], 10);
    const month = Number.parseInt(dmyMatch[2], 10) - 1;
    let year = dmyMatch[3]
      ? Number.parseInt(dmyMatch[3], 10)
      : startBase.getFullYear();
    if (year < 100) year += 2000;
    if (month >= 0 && month <= 11 && day >= 1 && day <= 31) {
      const candidate = new Date(year, month, day);
      if (!dmyMatch[3] && candidate < startBase) {
        year += 1;
      }
      targetDate = new Date(year, month, day);
      matchedPhrase = dmyMatch[0];
    }
  } else if (weekdayMatch) {
    const targetDay = WEEKDAYS[weekdayMatch[1].toLowerCase()];
    const currentDay = startBase.getDay();
    let diff = (targetDay - currentDay + 7) % 7;
    if (diff === 0) diff = 7;
    targetDate = new Date(startBase);
    targetDate.setDate(startBase.getDate() + diff);
    matchedPhrase = weekdayMatch[0];
  }

  if (!targetDate || Number.isNaN(targetDate.getTime())) {
    return { deadline: '', matchedPhrases: [] };
  }

  const timePhrase = applyOptionalTime(targetDate, text);
  const matchedPhrases = [matchedPhrase, timePhrase].filter(Boolean);
  return {
    deadline: toDateTimeLocalValue(targetDate.toISOString()),
    matchedPhrases,
  };
}

function buildTitle(rawSentence, { chefName, deadlinePhrases, priorityPhrase }) {
  let title = rawSentence.trim();

  if (chefName) {
    // Remove leading assignment form: "Vaibhav needs to ...", "@Barnan will ..."
    const chefPrefix = new RegExp(
      `^(?:please\\s+|pls\\s+|plz\\s+)?@?${escapeRegExp(chefName)}\\b[,:\\s-]*(?:will|needs?\\s+to|has\\s+to|have\\s+to|should|must|can|could|is\\s+going\\s+to|to)?\\s*`,
      'i'
    );
    title = title.replace(chefPrefix, '');
    // Remove inline or trailing @mention / chef mention
    const chefMention = new RegExp(
      `(?:\\b(?:assigned\\s+to|for|by)\\s+)?@${escapeRegExp(chefName)}\\b|\\b(?:assigned\\s+to|for)\\s+${escapeRegExp(chefName)}\\b`,
      'gi'
    );
    title = title.replace(chefMention, '');
  }

  // First-person / generic prefix removal
  title = title.replace(
    /^(?:please\s+|pls\s+|plz\s+)?(?:i\s+will|i'll|i\s+need\s+to|i\s+am\s+going\s+to|i'?m\s+on|we\s+need\s+to|someone\s+needs?\s+to|can\s+you\s+(?:please\s+)?)\s*/i,
    ''
  );

  // Remove matched deadline & priority phrases
  deadlinePhrases.forEach((phrase) => {
    if (phrase) {
      title = title.replace(new RegExp(escapeRegExp(phrase), 'gi'), '');
    }
  });
  if (priorityPhrase) {
    title = title.replace(new RegExp(escapeRegExp(priorityPhrase), 'gi'), '');
  }

  // Cleanup stray prepositions/punctuation
  title = title
    .replace(/\b(by|before|on|at|due|asap)\s*$/i, '')
    .replace(/[()[\],;:\s-]+$/g, '')
    .replace(/^[-–—,:;\s.]+/g, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/[.!]+$/g, '')
    .trim();

  if (!title) return '';
  return title.charAt(0).toUpperCase() + title.slice(1);
}

function tokenizeTitle(title) {
  return String(title || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 2 && !STOP_WORDS.has(word));
}

export function findLikelyDuplicate(title, existingOrders = []) {
  const cleanTitle = String(title || '').trim().toLowerCase();
  if (cleanTitle.length < 4) return null;
  const tokens = new Set(tokenizeTitle(cleanTitle));

  for (const order of existingOrders) {
    const otherTitle = String(order.title || '').trim().toLowerCase();
    if (!otherTitle) continue;
    if (otherTitle === cleanTitle) return order;

    if (
      cleanTitle.length >= 8 &&
      (otherTitle.includes(cleanTitle) || cleanTitle.includes(otherTitle))
    ) {
      return order;
    }

    const otherTokens = tokenizeTitle(otherTitle);
    if (tokens.size === 0 || otherTokens.length === 0) continue;

    let shared = 0;
    otherTokens.forEach((word) => {
      if (tokens.has(word)) shared += 1;
    });

    const union = new Set([...tokens, ...otherTokens]).size;
    const overlap = shared / Math.max(1, union);
    if (shared >= 2 && overlap >= 0.55) {
      return order;
    }
  }

  return null;
}

export function parseChatMessages(
  rawText,
  chefs = [],
  existingOrders = [],
  nowMs = Date.now()
) {
  if (typeof rawText !== 'string' || !rawText.trim()) {
    return { suggestions: [], ignoredCount: 0 };
  }

  const lines = rawText.split(/\r?\n/);
  const suggestions = [];
  let ignoredCount = 0;

  lines.forEach((rawLine) => {
    const { line, referenceDate } = stripChatPrefix(rawLine);
    if (!line) {
      if (rawLine.trim()) ignoredCount += 1;
      return;
    }

    const sentences = line
      .split(/(?<=[.!;])\s+/)
      .map((part) => part.trim())
      .filter(Boolean);

    sentences.forEach((sentence) => {
      if (isIgnoredLine(sentence)) {
        ignoredCount += 1;
        return;
      }

      const { chefId, matchedText: chefMatched } = extractChef(sentence, chefs);
      const { priority: _ignoredPriority, matchedPhrase: priorityPhrase } =
        extractPriority(sentence);
      const { deadline, matchedPhrases: deadlinePhrases } = extractDeadline(
        sentence,
        referenceDate,
        nowMs
      );

      const hasTaskSignal =
        Boolean(chefId) ||
        Boolean(deadline) ||
        Boolean(_ignoredPriority) ||
        ACTION_HINT_RE.test(sentence) ||
        ASSIGNMENT_VERBS_RE.test(sentence);

      if (!hasTaskSignal) {
        ignoredCount += 1;
        return;
      }

      const title = buildTitle(sentence, {
        chefName: chefMatched,
        deadlinePhrases,
        priorityPhrase,
      });

      if (!title || title.length < 3) {
        ignoredCount += 1;
        return;
      }

      const existingDup = findLikelyDuplicate(title, existingOrders);
      const batchDup = !existingDup
        ? findLikelyDuplicate(title, suggestions)
        : null;
      const duplicateMatch = existingDup || batchDup;

      suggestions.push({
        tempId: `sug-${suggestions.length + 1}`,
        approved: !duplicateMatch,
        title,
        chefId,
        deadline,
        priority: '',
        status: 'todo',
        sourceText: sentence,
        duplicateOf: duplicateMatch
          ? existingDup
            ? `#${duplicateMatch.id}: ${duplicateMatch.title}`
            : `another suggestion: ${duplicateMatch.title}`
          : null,
      });
    });
  });

  return { suggestions, ignoredCount };
}
