import json
import os
import re

log_file = r"C:\Users\saumi\.gemini\antigravity-ide\brain\70a9cc78-528f-4c3d-b1d4-90423aa18c79\.system_generated\logs\transcript.jsonl"

def extract_strings(obj):
    if isinstance(obj, dict):
        for v in obj.values():
            yield from extract_strings(v)
    elif isinstance(obj, list):
        for item in obj:
            yield from extract_strings(item)
    elif isinstance(obj, str):
        yield obj

with open(log_file, "r", encoding="utf-8") as f:
    for line in f:
        step = json.loads(line)
        for s in extract_strings(step):
            if "File Path: `file:///d:/Rakshak/" in s:
                # Extract path
                match = re.search(r"File Path: `file:///d:/Rakshak/([^`]+)`", s)
                if match:
                    rel_path = match.group(1)
                    # Extract content
                    content_start = s.find("1: ")
                    if content_start != -1:
                        content_end = s.rfind("\nThe above content shows the entire")
                        file_content = s[content_start:content_end]
                        # Remove line numbers
                        clean_lines = []
                        for l in file_content.split('\n'):
                            idx = l.find(': ')
                            if idx != -1:
                                clean_lines.append(l[idx+2:])
                            else:
                                clean_lines.append(l)
                        
                        full_path = os.path.join(r"d:\Rakshak", rel_path)
                        os.makedirs(os.path.dirname(full_path), exist_ok=True)
                        with open(full_path, "w", encoding="utf-8") as out:
                            out.write('\n'.join(clean_lines))
                        print(f"Recovered {rel_path}")
