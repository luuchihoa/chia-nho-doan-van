#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Công cụ dòng lệnh (CLI) chia nhỏ đoạn văn bản tiếng Việt thông minh.
Hỗ trợ chia theo số câu, số từ, số ký tự, dấu ngắt tùy chỉnh và xử lý hàng loạt file .txt.
"""

import sys
import re
import argparse
from pathlib import Path

# Danh sách từ viết tắt tiếng Việt & tiếng Anh thông dụng để tránh ngắt nhầm câu
ABBREVIATIONS = [
    'TP.HCM', 'Tp.HCM', 'TP.HN', 'Tp.HN', 'v.v.', 'v.v', 'ThS.', 'TS.', 'PGS.', 'GS.',
    'BS.', 'KTS.', 'Mr.', 'Mrs.', 'Ms.', 'Dr.', 'Prof.', 'St.', 'e.g.', 'i.e.', 'vs.',
    'No.', 'no.', 'Co.', 'Ltd.', 'Inc.', 'Corp.', 'Jan.', 'Feb.', 'Mar.', 'Apr.', 'Aug.',
    'Sept.', 'Oct.', 'Nov.', 'Dec.'
]

# Bảng từ điển phiên âm mặc định
DEFAULT_DICTIONARY = {
    'Ít-ra-en': 'Ít ra ên',
    'ít-ra-en': 'ít ra ên',
    'Dơ-rúp-ba-ven': 'Dơ rúp ba ven',
    'dơ-rúp-ba-ven': 'dơ rúp ba ven',
    'A-bơ-ra-ham': 'A bơ ra ham',
    'a-bơ-ra-ham': 'a bơ ra ham',
    'Bết-lê-hem': 'Bết lê hem',
    'bết-lê-hem': 'bết lê hem',
    'Giê-ru-sa-lem': 'Giê ru sa lem',
    'giê-ru-sa-lem': 'giê ru sa lem',
    'Giê-xu': 'Giê su',
    'giê-xu': 'giê su',
    'Đa-vít': 'Đa vít',
    'đa-vít': 'đa vít',
    'Môi-se': 'Môi se',
    'môi-se': 'môi se',
    'Sa-lô-môn': 'Sa lô môn',
    'sa-lô-môn': 'sa lô môn',
    'Phao-lô': 'Phao lô',
    'phao-lô': 'phao lô',
    'Phi-líp': 'Phi líp',
    'phi-líp': 'phi líp',
    'Ti-mô-thê': 'Ti mô thê',
    'ti-mô-thê': 'ti mô thê',
    'Gia-cốp': 'Gia cốp',
    'gia-cốp': 'gia cốp',
    'Ma-ri-a': 'Ma ri a',
    'ma-ri-a': 'ma ri a',
    'Sa-ma-ri': 'Sa ma ri',
    'sa-ma-ri': 'sa ma ri'
}

def clean_text(text: str) -> str:
    """Chuẩn hóa khoảng trắng và loại bỏ khoảng cách trước dấu câu."""
    # Xóa khoảng trắng trước dấu câu
    text = re.sub(r'\s+([,.;:!?])', r'\1', text)
    # Gộp khoảng trắng thừa
    text = re.sub(r'[ \t]+', ' ', text)
    return text.strip()

def apply_dictionary_replacements(text: str, custom_dict: dict = None, match_case: bool = False) -> str:
    """Thay thế các từ theo bảng từ điển thông minh với bảo toàn chữ hoa/thường."""
    d = dict(DEFAULT_DICTIONARY)
    if custom_dict:
        d.update(custom_dict)
    
    result = text
    sorted_keys = sorted(d.keys(), key=len, reverse=True)
    for from_word in sorted_keys:
        to_word = d[from_word]
        if not from_word or to_word is None:
            continue
        
        escaped = re.escape(from_word)
        
        if match_case:
            pattern = re.compile(escaped)
            result = pattern.sub(to_word, result)
        else:
            pattern = re.compile(escaped, re.IGNORECASE)
            def repl(match):
                m = match.group(0)
                # 1. Toàn bộ chữ hoa
                if m.isupper() and m.lower() != m.upper():
                    return to_word.upper()
                # 2. Bắt đầu bằng chữ hoa
                if m and m[0].isupper() and m[0].lower() != m[0].upper():
                    return re.sub(r'\S', lambda c: c.group(0).upper(), to_word, count=1)
                # 3. Giữ nguyên
                return to_word
            result = pattern.sub(repl, result)
            
    return result

def convert_hyphens_to_spaces(text: str) -> str:
    """Chuyển dấu gạch nối giữa các chữ cái thành khoảng trắng (Dơ-rúp-ba-ven -> Dơ rúp ba ven)."""
    return re.sub(r'(?<=[A-Za-zÀ-ỹ])-(?=[A-Za-zÀ-ỹ])', ' ', text)

def ensure_punctuation_spacing(text: str) -> str:
    """Đảm bảo có khoảng trắng hợp lý sau dấu câu."""
    text = re.sub(r'([,;:!?])([A-Za-zÀ-ỹ])', r'\1 \2', text)
    text = re.sub(r'(\.)([A-ZÀ-Ỹ])', r'\1 \2', text)
    return text

def protect_tokens(text: str, smart_abbrev: bool = True):
    """Bảo vệ chữ viết tắt và số thập phân khỏi việc bị tách nhầm."""
    protected = text
    token_map = {}
    counter = 0

    if smart_abbrev:
        for abbr in ABBREVIATIONS:
            pattern = re.escape(abbr)
            matches = list(re.finditer(pattern, protected, flags=re.IGNORECASE))
            for m in reversed(matches):
                placeholder = f"___ABBR_{counter}___"
                token_map[placeholder] = m.group(0)
                protected = protected[:m.start()] + placeholder + protected[m.end():]
                counter += 1

        # Bảo vệ số thập phân (vd: 3.14, 1.000.000)
        def num_repl(m):
            nonlocal counter
            placeholder = f"___NUM_{counter}___"
            token_map[placeholder] = m.group(0)
            counter += 1
            return placeholder

        protected = re.sub(r'(\d+)\.(\d+)', num_repl, protected)

    return protected, token_map

def restore_tokens(text: str, token_map: dict) -> str:
    """Khôi phục lại các từ viết tắt và số đã được bảo vệ."""
    for placeholder, original in token_map.items():
        text = text.replace(placeholder, original)
    return text

def split_into_sentences(text: str, smart_abbrev: bool = True) -> list[str]:
    """Tách đoạn văn thành từng câu hoàn chỉnh."""
    if not text.strip():
        return []

    protected, token_map = protect_tokens(text, smart_abbrev)
    pattern = re.compile(r'([^.!?…]+[.!?…]+["\'”’»\)]*)(\s+|$)')
    sentences = []
    last_idx = 0

    for match in pattern.finditer(protected):
        sent = match.group(1).strip()
        if sent:
            sentences.append(restore_tokens(sent, token_map))
        last_idx = match.end()

    if last_idx < len(protected):
        remaining = protected[last_idx:].strip()
        if remaining:
            sentences.append(restore_tokens(remaining, token_map))

    return [s for s in sentences if s]

def split_by_clauses(text: str, smart_abbrev: bool = True) -> list[str]:
    """Tách theo vế câu (dấu phẩy, chấm phẩy, chấm câu)."""
    if not text.strip():
        return []
    protected, token_map = protect_tokens(text, smart_abbrev)
    pattern = re.compile(r'([^,;:!?.…\n]+[,;:!?.…]*)')
    clauses = []
    for match in pattern.finditer(protected):
        c = match.group(1).strip()
        if c:
            clauses.append(restore_tokens(c, token_map))
    return [c for c in clauses if c]

def count_words(text: str) -> int:
    """Đếm số từ / âm tiết tiếng Việt chính xác, tách dấu gạch nối giữa các từ phiên âm (vd: Dơ-rúp-ba-ven -> 4 từ)."""
    if not text or not text.strip():
        return 0
    replaced = re.sub(r'(?<=[\wÀ-ỹ])-(?=[\wÀ-ỹ])', ' ', text, flags=re.UNICODE)
    words = re.findall(r'[\wÀ-ỹ]+', replaced)
    return len(words)

def split_by_words(text: str, min_words: int = 1, max_words: int = 30, smart_abbrev: bool = True) -> list[str]:
    """Tách theo giới hạn số từ thuần túy với bảo toàn ranh giới câu và ngưỡng tối thiểu."""
    min_words = max(1, min_words)
    max_words = max(min_words, max_words)

    sentences = split_into_sentences(text, smart_abbrev)
    chunks = []
    current_chunk = []
    current_count = 0

    for sent in sentences:
        count = count_words(sent)
        if count == 0:
            continue

        if count > max_words:
            if current_chunk:
                chunks.append(" ".join(current_chunk))
                current_chunk = []
                current_count = 0
            units = sent.split()
            sub_chunk = []
            sub_count = 0
            for u in units:
                u_cnt = count_words(u)
                if sub_count + u_cnt <= max_words:
                    sub_chunk.append(u)
                    sub_count += u_cnt
                else:
                    if sub_chunk:
                        chunks.append(" ".join(sub_chunk))
                    sub_chunk = [u]
                    sub_count = u_cnt
            if sub_chunk:
                if sub_count < min_words and chunks:
                    chunks[-1] += " " + " ".join(sub_chunk)
                else:
                    current_chunk = sub_chunk
                    current_count = sub_count
        elif current_count + count <= max_words:
            current_chunk.append(sent)
            current_count += count
        else:
            if current_chunk:
                chunks.append(" ".join(current_chunk))
            current_chunk = [sent]
            current_count = count

    if current_chunk:
        if current_count < min_words and chunks:
            chunks[-1] += " " + " ".join(current_chunk)
        else:
            chunks.append(" ".join(current_chunk))

    # Merge any remaining chunk < min_words
    result = []
    for c in chunks:
        cnt = count_words(c)
        if cnt < min_words and result:
            result[-1] += " " + c
        else:
            result.append(c)

    return [c for c in result if c.strip()]

def split_by_words_and_punct(text: str, min_words: int = 1, max_words: int = 25, include_commas: bool = True, smart_abbrev: bool = True) -> list[str]:
    """Tách theo giới hạn số từ kết hợp ngắt dấu câu (; . : ! ,) và ngưỡng tối thiểu."""
    if not text.strip():
        return []
    min_words = max(1, min_words)
    max_words = max(min_words, max_words)

    if include_commas:
        pattern = re.compile(r'([^.!?…;:,\n]+[.!?…;:,\n]*["\'”’»\)]*)(\s+|$)')
    else:
        pattern = re.compile(r'([^.!?…;:\n]+[.!?…;:\n]*["\'”’»\)]*)(\s+|$)')

    clauses = []
    for match in pattern.finditer(text):
        c = match.group(1).strip()
        if c:
            clauses.append(c)

    chunks = []
    current_chunk = []
    current_word_count = 0

    for clause in clauses:
        count = count_words(clause)
        if count == 0:
            continue

        if current_word_count + count <= max_words:
            current_chunk.append(clause)
            current_word_count += count
        else:
            if current_chunk:
                chunks.append(' '.join(current_chunk))
                current_chunk = []
                current_word_count = 0

            if count > max_words:
                units = clause.split()
                sub_chunk = []
                sub_count = 0
                for u in units:
                    u_cnt = count_words(u)
                    if sub_count + u_cnt <= max_words:
                        sub_chunk.append(u)
                        sub_count += u_cnt
                    else:
                        if sub_chunk:
                            chunks.append(" ".join(sub_chunk))
                        sub_chunk = [u]
                        sub_count = u_cnt
                if sub_chunk:
                    if sub_count < min_words and chunks:
                        chunks[-1] += " " + " ".join(sub_chunk)
                    else:
                        current_chunk = sub_chunk
                        current_word_count = sub_count
            else:
                current_chunk.append(clause)
                current_word_count = count

    if current_chunk:
        if current_word_count < min_words and chunks:
            chunks[-1] += " " + " ".join(current_chunk)
        else:
            chunks.append(' '.join(current_chunk))

    # Merge any remaining chunk < min_words
    result = []
    for c in chunks:
        cnt = count_words(c)
        if cnt < min_words and result:
            result[-1] += " " + c
        else:
            result.append(c)

    return [c for c in result if c.strip()]

def split_by_chars(text: str, max_chars: int, smart_abbrev: bool = True) -> list[str]:
    """Tách theo giới hạn số ký tự tối đa mỗi đoạn."""
    sentences = split_into_sentences(text, smart_abbrev)
    chunks = []
    current_chunk = ""

    for sent in sentences:
        if len(sent) > max_chars:
            if current_chunk.strip():
                chunks.append(current_chunk.strip())
                current_chunk = ""
            words = sent.split()
            temp = ""
            for w in words:
                candidate = (temp + " " + w).strip()
                if len(candidate) <= max_chars:
                    temp = candidate
                else:
                    if temp:
                        chunks.append(temp)
                    temp = w
            if temp:
                current_chunk = temp
        elif len((current_chunk + " " + sent).strip()) <= max_chars:
            current_chunk = (current_chunk + " " + sent).strip()
        else:
            if current_chunk.strip():
                chunks.append(current_chunk.strip())
            current_chunk = sent

    if current_chunk.strip():
        chunks.append(current_chunk.strip())
    return chunks

def parse_custom_delimiters(input_delim: str, text: str = "") -> list[str]:
    """Phân tích ký tự phân cách đơn hoặc danh sách nhiều ký tự phân cách (ví dụ: '|,|.|', '| , .', '.,;', '---, ###')."""
    if not input_delim or not input_delim.strip():
        return ['.']
    raw = input_delim.strip()

    # 1. Khớp chính xác chuỗi nhiều ký tự trong văn bản (ví dụ: "---", "###", " | ")
    if len(raw) > 1 and text and raw in text:
        return [raw]

    # 2. Xử lý ký tự escape \n, \t
    if raw == r'\n':
        return ['\n']
    if raw == r'\t':
        return ['\t']

    # 3. Ký tự trong ngoặc vuông regex như "[|.,]"
    bracket_match = re.match(r'^\[(.*)\]$', raw)
    if bracket_match:
        return list(dict.fromkeys(bracket_match.group(1)))

    clean = raw.replace(r'\n', '\n').replace(r'\t', '\t')

    # 4. Kiểm tra các từ nhiều ký tự phân tách bằng dấu phẩy/gạch/khoảng trắng (ví dụ: "---, ###, ===")
    parts = [p for p in re.split(r'[\s,;|]+', clean) if p]
    if len(parts) > 1 and any(len(p) > 1 for p in parts):
        return parts

    # 5. Lấy danh sách các ký tự dấu câu đơn lẻ (ví dụ: "|,|.|" -> ['|', ',', '.'])
    char_set = []
    for ch in clean:
        if ch not in (' ', '\t') and ch not in char_set:
            char_set.append(ch)

    if len(char_set) > 1:
        return char_set

    return [raw]

def split_by_custom_delimiters(text: str, input_delim: str) -> list[str]:
    """Tách văn bản theo 1 hoặc nhiều ký tự phân cách tùy chỉnh."""
    if not text:
        return []
    delims = parse_custom_delimiters(input_delim, text)
    sorted_delims = sorted(delims, key=len, reverse=True)
    pattern_parts = []
    for d in sorted_delims:
        if d == '\n':
            pattern_parts.append(r'\n')
        elif d == '\t':
            pattern_parts.append(r'\t')
        else:
            pattern_parts.append(re.escape(d))
    pattern = re.compile('|'.join(pattern_parts))
    return [s.strip() for s in pattern.split(text) if s.strip()]

def normalize_ending_period(text: str) -> str:
    """Tự động thêm dấu chấm vào cuối mỗi đoạn, nếu đoạn có dấu khác thì chuyển về dấu chấm."""
    if not text or not text.strip():
        return text
    s = text.strip()

    # Khớp dấu ngoặc / dấu nháy ở cuối câu: e.g. '“', '”', '"', ')', ']'
    quote_match = re.match(r'^(.*?)(([”"\'\)\]»]+))$', s)
    if quote_match:
        main_text = quote_match.group(1).strip()
        quotes = quote_match.group(2)
        main_text = re.sub(r'[.,;:!?…~–—\-\s]+$', '', main_text)
        if main_text:
            return f"{main_text}.{quotes}"
        return f"{main_text}{quotes}"

    s = re.sub(r'[.,;:!?…~–—\-\s]+$', '', s)
    if s:
        return s + "."
    return text

def apply_prefix(chunks: list[str], prefix_style: str) -> list[str]:
    """Thêm tiền tố / đánh số đoạn."""
    formatted = []
    for i, c in enumerate(chunks, 1):
        if prefix_style == 'literal_newline':
            formatted.append(f"\\n {c}")
        elif prefix_style == 'slash_n':
            formatted.append(f"\\n{c}")
        elif prefix_style == 'newline':
            formatted.append(f"\n{c}")
        elif prefix_style == 'number_dot':
            formatted.append(f"{i}. {c}")
        elif prefix_style == 'number_bracket':
            formatted.append(f"[{i}] {c}")
        elif prefix_style == 'paragraph_label':
            formatted.append(f"Đoạn {i}: {c}")
        elif prefix_style == 'part_label':
            formatted.append(f"Phần {i} - {c}")
        elif prefix_style == 'dash':
            formatted.append(f"- {c}")
        elif prefix_style == 'bullet':
            formatted.append(f"• {c}")
        elif prefix_style == 'arrow':
            formatted.append(f"👉 {c}")
        else:
            formatted.append(c)
    return formatted

def process_text(
    text: str,
    mode: str = 'words_punct',
    param: int = 25,
    min_words: int = 10,
    custom_delim: str = '.',
    linebreak: str = 'double',
    prefix: str = 'none',
    capitalize: bool = True,
    ending_period: bool = True,
    smart_abbrev: bool = True,
    include_commas: bool = True,
    remove_hyphens: bool = True,
    use_dict: bool = True,
    custom_dict: dict = None,
    match_case: bool = False
) -> str:
    """Hàm xử lý chính để tách văn bản."""
    if not text.strip():
        return ""

    # Bảng đổi từ phiên âm
    if use_dict:
        text = apply_dictionary_replacements(text, custom_dict, match_case=match_case)

    # Bảo vệ token viết tắt
    if smart_abbrev:
        protected_text, token_map = protect_tokens(text)
    else:
        protected_text, token_map = text, {}

    # Chuẩn hóa khoảng trắng & dấu câu
    cleaned = ensure_punctuation_spacing(protected_text)
    if remove_hyphens:
        cleaned = convert_hyphens_to_spaces(cleaned)
    cleaned = clean_text(cleaned)

    # Phân đoạn theo chế độ
    if mode == 'words_punct':
        chunks = split_by_words_and_punct(cleaned, min_words=min_words, max_words=max(min_words, param), include_commas=include_commas, smart_abbrev=False)
        chunks = [restore_tokens(c, token_map) for c in chunks]
    elif mode == 'sentences':
        pattern = re.compile(r'([^.!?…]+[.!?…]+["\'”’»\)]*)(\s+|$)')
        sentences = []
        last_idx = 0
        for match in pattern.finditer(cleaned):
            sent = match.group(1).strip()
            if sent:
                sentences.append(restore_tokens(sent, token_map))
            last_idx = match.end()
        if last_idx < len(cleaned):
            rem = cleaned[last_idx:].strip()
            if rem:
                sentences.append(restore_tokens(rem, token_map))
        group_size = max(1, param)
        chunks = [" ".join(sentences[i:i + group_size]) for i in range(0, len(sentences), group_size)]
    elif mode == 'words':
        chunks = split_by_words(cleaned, min_words=min_words, max_words=max(min_words, param), smart_abbrev=False)
        chunks = [restore_tokens(c, token_map) for c in chunks]
    elif mode == 'chars':
        chunks = split_by_chars(cleaned, max(10, param), smart_abbrev=False)
        chunks = [restore_tokens(c, token_map) for c in chunks]
    elif mode == 'delimiters':
        chunks = [restore_tokens(s.strip(), token_map) for s in split_by_custom_delimiters(cleaned, custom_delim) if s.strip()]
    elif mode == 'commas':
        pattern = re.compile(r'([^,;:!?.…\n]+[,;:!?.…]*)')
        clauses = []
        for match in pattern.finditer(cleaned):
            c = match.group(1).strip()
            if c:
                clauses.append(restore_tokens(c, token_map))
        chunks = [c for c in clauses if c]
    else:
        chunks = [restore_tokens(cleaned, token_map)]

    # Clean & Capitalize & Ending Period
    cleaned_chunks = []
    for c in chunks:
        if remove_hyphens:
            c = convert_hyphens_to_spaces(c)
        c = clean_text(c)
        if c:
            if capitalize:
                c = c[0].upper() + c[1:]
            if ending_period:
                c = normalize_ending_period(c)
            cleaned_chunks.append(c)

    # Prefix
    formatted_chunks = apply_prefix(cleaned_chunks, prefix)

    # Separator
    if linebreak == 'single':
        sep = '\n'
    elif linebreak == 'dash':
        sep = '\n\n---\n\n'
    else:
        sep = '\n\n'

    return sep.join(formatted_chunks)

def main():
    parser = argparse.ArgumentParser(description="Công cụ chia nhỏ đoạn văn tiếng Việt thông minh")
    parser.add_argument("input", nargs="?", help="Đường dẫn file .txt cần xử lý (hoặc bỏ trống để đọc từ bàn phím)")
    parser.add_argument("-o", "--output", help="Đường dẫn file .txt xuất kết quả")
    parser.add_argument("-m", "--mode", choices=['words_punct', 'sentences', 'words', 'chars', 'delimiters', 'commas'], default='words_punct', help="Chế độ chia: words_punct (giới hạn từ + dấu câu), sentences (câu), words (từ), chars (ký tự), delimiters (kí tự), commas (dấu phẩy/vế câu)")
    parser.add_argument("-n", "--number", type=int, default=25, help="Số từ tối đa, số câu hoặc số ký tự mỗi đoạn")
    parser.add_argument("--min", "--min-words", type=int, default=10, help="Số từ tối thiểu mỗi đoạn (tránh đoạn quá ngắn)")
    parser.add_argument("-d", "--delim", default=".", help="Ký tự phân cách nếu dùng mode delimiters")
    parser.add_argument("-l", "--linebreak", choices=['single', 'double', 'dash'], default='double', help="Kiểu ngắt dòng: single (\\n), double (\\n\\n), dash (---)")
    parser.add_argument("-p", "--prefix", choices=['none', 'literal_newline', 'slash_n', 'newline', 'number_dot', 'number_bracket', 'paragraph_label', 'part_label', 'dash', 'bullet', 'arrow'], default='none', help="Kiểu đánh số / tiền tố đoạn")
    parser.add_argument("--no-cap", action="store_true", help="Không tự động viết hoa đầu đoạn")
    parser.add_argument("--no-ending-period", action="store_true", help="Không tự động kết thúc mỗi đoạn bằng dấu chấm (.)")
    parser.add_argument("--no-comma", action="store_true", help="Không ngắt ở dấu phẩy (chỉ ngắt ở . ! ? ; :) trong mode words_punct")
    parser.add_argument("--keep-hyphens", action="store_true", help="Giữ nguyên dấu gạch nối trong từ phiên âm (không đổi thành dấu cách)")
    parser.add_argument("--no-dict", action="store_true", help="Không áp dụng bảng đổi từ phiên âm tự động (ít-ra-en -> ít ra ên)")
    parser.add_argument("--match-case", action="store_true", help="Phân biệt chính xác chữ hoa/thường khi đổi từ (en != En)")

    args = parser.parse_args()

    # Đọc nội dung
    if args.input:
        in_path = Path(args.input)
        if not in_path.exists():
            print(f"Lỗi: Không tìm thấy file {args.input}", file=sys.stderr)
            sys.exit(1)
        text = in_path.read_text(encoding='utf-8')
    else:
        if sys.stdin.isatty():
            print("Nhập văn bản (kết thúc bằng Ctrl+D trên Mac/Linux hoặc Ctrl+Z trên Windows):")
        text = sys.stdin.read()

    result = process_text(
        text=text,
        mode=args.mode,
        param=args.number,
        min_words=args.min,
        custom_delim=args.delim,
        linebreak=args.linebreak,
        prefix=args.prefix,
        capitalize=not args.no_cap,
        ending_period=not args.no_ending_period,
        smart_abbrev=True,
        include_commas=not args.no_comma,
        remove_hyphens=not args.keep_hyphens,
        use_dict=not args.no_dict,
        match_case=args.match_case
    )

    # Xuất kết quả
    if args.output:
        out_path = Path(args.output)
        out_path.write_text(result, encoding='utf-8')
        print(f"✅ Đã xử lý và lưu kết quả vào: {out_path.resolve()}")
    else:
        print(result)

if __name__ == "__main__":
    main()
