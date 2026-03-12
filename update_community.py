import os
import re

directory = r"e:\1 web\trading"

def process_files():
    files_updated = []
    for filename in os.listdir(directory):
        if filename.endswith(".html") and filename != "social-community.html":
            filepath = os.path.join(directory, filename)
            
            with open(filepath, "r", encoding="utf-8") as f:
                content = f.read()
            
            # Function to replace the matched block
            def replacer(match):
                block = match.group(0)
                # update href
                block = re.sub(r'href="[^"]*"', 'href="social-community.html"', block)
                # update text
                block = re.sub(r'(</i>\s*)Community(\s*</a>)', r'\1Social Community\2', block)
                return block
                
            # Regex to find the community sidebar link block
            pattern = re.compile(
                r'<a[^>]*>\s*<i class="fa-solid fa-users-rectangle[^>]*></i>\s*Community\s*</a>',
                re.IGNORECASE | re.DOTALL
            )
            
            new_content, count = pattern.subn(replacer, content)
            
            if count > 0:
                with open(filepath, "w", encoding="utf-8") as f:
                    f.write(new_content)
                files_updated.append(filename)
                
    print(f"Updated {len(files_updated)} files: {', '.join(files_updated)}")

if __name__ == "__main__":
    process_files()
