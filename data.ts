import { ProjectData, Requirement, Milestone, FileNode, CodeFile } from './types';

export const MAIN_PY_CODE = `# src/editor/main.py
import os
import re
import tkinter as tk
from tkinter import ttk, filedialog, messagebox
from tkinter.scrolledtext import ScrolledText

from .utils import read_file, write_file
from .highlighter import SyntaxHighlighter

APP_TITLE = "SimplePyEditor"

# Define Theme Colors
THEMES = {
    "Light": {
        "bg": "#ffffff",
        "fg": "#000000",
        "insert": "#000000",
        "select_bg": "#cce8ff",
        "select_fg": "#000000",
        "status_bg": "#f0f0f0",
        "status_fg": "#000000"
    },
    "Dark": {
        "bg": "#1e1e1e",
        "fg": "#d4d4d4",
        "insert": "#ffffff",
        "select_bg": "#264f78",
        "select_fg": "#ffffff",
        "status_bg": "#007acc",
        "status_fg": "#ffffff"
    }
}

class EditorTab(tk.Frame):
    def __init__(self, master, app_instance):
        super().__init__(master)
        self.app = app_instance
        self.filepath = None
        self.text_changed = False
        
        # Create Text Widget
        self.text = ScrolledText(self, wrap='word', undo=True, font=("Consolas", 11))
        self.text.pack(fill='both', expand=True)
        
        # Bindings
        self.text.bind('<<Modified>>', self._on_text_modified)
        self.text.bind('<KeyRelease>', self._on_key_release)
        
        # Syntax Highlighter
        self.highlighter = SyntaxHighlighter(self.text)

    def _on_text_modified(self, event=None):
        if self.text.edit_modified():
            self.text_changed = True
            self.app.update_status() 
            self.app.update_tab_title(self)
            self.text.edit_modified(False)

    def _on_key_release(self, event=None):
        self.highlighter.highlight()

class TextEditor(tk.Tk):
    def __init__(self):
        super().__init__()
        self.title(APP_TITLE)
        self.geometry("900x600")

        self.current_theme = "Light"
        self.autosave_var = tk.BooleanVar(value=False)

        self._create_layout()
        self._create_menu()
        self._bind_shortcuts()
        
        # Start with one empty tab
        self.add_tab()
        
        # Apply initial theme
        self._apply_theme()
        
        # Start autosave loop
        self._check_autosave()

    def _create_layout(self):
        self.notebook = ttk.Notebook(self)
        self.notebook.pack(fill='both', expand=True)
        self.notebook.bind('<<NotebookTabChanged>>', self._on_tab_changed)

        self.status = tk.Label(self, text="Ln 1, Col 1 | Words: 0 Chars: 0", anchor='w')
        self.status.pack(side='bottom', fill='x')

    def _create_menu(self):
        menubar = tk.Menu(self)
        
        # File Menu
        filemenu = tk.Menu(menubar, tearoff=False)
        filemenu.add_command(label="New Tab", accelerator="Ctrl+N", command=self.add_tab)
        filemenu.add_command(label="Open...", accelerator="Ctrl+O", command=self.open_file)
        filemenu.add_command(label="Save", accelerator="Ctrl+S", command=self.save_file)
        filemenu.add_command(label="Save As...", accelerator="Ctrl+Shift+S", command=self.save_as)
        filemenu.add_command(label="Close Tab", accelerator="Ctrl+W", command=self.close_current_tab)
        filemenu.add_checkbutton(label="Autosave", variable=self.autosave_var)
        filemenu.add_separator()
        filemenu.add_command(label="Exit", accelerator="Ctrl+Q", command=self.on_exit)
        menubar.add_cascade(label="File", menu=filemenu)

        # Edit Menu (Delegates to active tab's text widget)
        editmenu = tk.Menu(menubar, tearoff=False)
        # We use a lambda that resolves active_text() at runtime
        editmenu.add_command(label="Undo", accelerator="Ctrl+Z", command=lambda: self.active_text() and self.active_text().event_generate("<<Undo>>"))
        editmenu.add_command(label="Redo", accelerator="Ctrl+Y", command=lambda: self.active_text() and self.active_text().event_generate("<<Redo>>"))
        editmenu.add_separator()
        editmenu.add_command(label="Cut", accelerator="Ctrl+X", command=lambda: self.active_text() and self.active_text().event_generate("<<Cut>>"))
        editmenu.add_command(label="Copy", accelerator="Ctrl+C", command=lambda: self.active_text() and self.active_text().event_generate("<<Copy>>"))
        editmenu.add_command(label="Paste", accelerator="Ctrl+V", command=lambda: self.active_text() and self.active_text().event_generate("<<Paste>>"))
        editmenu.add_separator()
        editmenu.add_command(label="Find/Replace", accelerator="Ctrl+F", command=self.find_replace_dialog)
        menubar.add_cascade(label="Edit", menu=editmenu)

        # View Menu
        viewmenu = tk.Menu(menubar, tearoff=False)
        viewmenu.add_command(label="Toggle Theme", command=self.toggle_theme)
        menubar.add_cascade(label="View", menu=viewmenu)

        self.config(menu=menubar)

    def _bind_shortcuts(self):
        self.bind("<Control-n>", lambda e: self.add_tab())
        self.bind("<Control-N>", lambda e: self.add_tab())
        self.bind("<Control-o>", lambda e: self.open_file())
        self.bind("<Control-s>", lambda e: self.save_file())
        self.bind("<Control-S>", lambda e: self.save_file())
        self.bind("<Control-Shift-S>", lambda e: self.save_as())
        self.bind("<Control-w>", lambda e: self.close_current_tab())
        self.bind("<Control-q>", lambda e: self.on_exit())
        self.bind("<Control-f>", lambda e: self.find_replace_dialog())

    # --- Tab Management ---
    def get_active_tab(self):
        select_id = self.notebook.select()
        if not select_id: return None
        return self.nametowidget(select_id)

    def active_text(self):
        tab = self.get_active_tab()
        return tab.text if tab else None

    def add_tab(self, filepath=None, content=None):
        tab = EditorTab(self.notebook, self)
        
        if filepath:
            tab.filepath = filepath
            filename = os.path.basename(filepath)
            tab.highlighter.update_lexer(filepath)
        else:
            filename = "Untitled"
            tab.highlighter.update_lexer(None)
            
        if content:
            tab.text.insert('1.0', content)
            tab.highlighter.highlight()
            tab.text.edit_modified(False)
            
        self.notebook.add(tab, text=filename)
        self.notebook.select(tab)
        self._apply_theme_to_tab(tab)
        self.update_status()

    def close_current_tab(self):
        tab = self.get_active_tab()
        if not tab: return
        
        if tab.text_changed:
            filename = os.path.basename(tab.filepath) if tab.filepath else "Untitled"
            confirm = messagebox.askyesnocancel("Unsaved Changes", f"Save changes to {filename}?")
            if confirm is True:
                self.save_file()
                if tab.text_changed: return # Cancelled inside save_as or failed
            elif confirm is False:
                pass # Discard
            else:
                return # Cancel
        
        self.notebook.forget(tab)
        tab.destroy()
        
        if self.notebook.index("end") == 0:
            # Optionally close app or create new untitled tab
            self.add_tab() # Keep at least one tab open

    def _on_tab_changed(self, event):
        self.update_status()

    def update_tab_title(self, tab):
        filename = os.path.basename(tab.filepath) if tab.filepath else "Untitled"
        mod = "*" if tab.text_changed else ""
        try:
            self.notebook.tab(tab, text=f"{filename}{mod}")
        except:
            pass

    # --- File Operations ---
    
    def open_file(self):
        path = filedialog.askopenfilename(filetypes=[("Text Files", "*.txt;*.py;*.md;*.csv;*.*")])
        if not path: return
        
        try:
            content = read_file(path)
            # If current tab is empty and untitled, reuse it
            current = self.get_active_tab()
            is_empty = not current.filepath and not current.text_changed and not current.text.get("1.0", "end-1c")
            
            if is_empty:
                current.filepath = path
                current.text.delete('1.0', 'end')
                current.text.insert('1.0', content)
                current.text_changed = False
                current.highlighter.update_lexer(path)
                current.highlighter.highlight()
                self.update_tab_title(current)
                self.update_status()
            else:
                self.add_tab(path, content)
        except Exception as ex:
            messagebox.showerror("Open Error", f"Could not open file:\\n{ex}")

    def save_file(self):
        tab = self.get_active_tab()
        if not tab: return
        
        if tab.filepath:
            try:
                write_file(tab.filepath, tab.text.get('1.0', 'end-1c'))
                tab.text_changed = False
                self.update_tab_title(tab)
                self.update_status()
            except Exception as ex:
                messagebox.showerror("Save Error", f"Could not save file:\\n{ex}")
        else:
            self.save_as()

    def save_as(self):
        tab = self.get_active_tab()
        if not tab: return

        path = filedialog.asksaveasfilename(defaultextension=".txt",
                                            filetypes=[("Text Files", "*.txt"), ("All Files", "*.*")])
        if path:
            try:
                write_file(path, tab.text.get('1.0', 'end-1c'))
                tab.filepath = path
                tab.text_changed = False
                tab.highlighter.update_lexer(path)
                tab.highlighter.highlight()
                self.update_tab_title(tab)
                self.update_status()
            except Exception as ex:
                messagebox.showerror("Save Error", f"Could not save file:\\n{ex}")

    def on_exit(self):
        # Check all tabs for changes
        for tab_id in self.notebook.tabs():
            tab = self.nametowidget(tab_id)
            if tab.text_changed:
                self.notebook.select(tab)
                filename = os.path.basename(tab.filepath) if tab.filepath else "Untitled"
                confirm = messagebox.askyesnocancel("Unsaved Changes", f"Save changes to {filename}?")
                if confirm is True:
                    self.save_file()
                    if tab.text_changed: return # Save failed or cancelled
                elif confirm is None:
                    return # Cancel exit
        self.destroy()

    def update_status(self):
        tab = self.get_active_tab()
        if not tab:
            self.status.config(text="")
            self.title(APP_TITLE)
            return
            
        text_widget = tab.text
        text_content = text_widget.get('1.0', 'end-1c')
        row, col = text_widget.index("insert").split('.')
        words = len(text_content.split())
        chars = len(text_content)
        
        filename = os.path.basename(tab.filepath) if tab.filepath else "Untitled"
        self.title(f"{filename} - {APP_TITLE}")
        self.status.config(text=f"Ln {row}, Col {col} | Words: {words} Chars: {chars}")

    # --- Theme & Styles ---

    def toggle_theme(self):
        self.current_theme = "Dark" if self.current_theme == "Light" else "Light"
        self._apply_theme()

    def _apply_theme(self):
        theme = THEMES[self.current_theme]
        self.config(bg=theme["bg"])
        self.status.config(bg=theme["status_bg"], fg=theme["status_fg"])
        
        # Apply to all tabs
        for tab_id in self.notebook.tabs():
            tab = self.nametowidget(tab_id)
            self._apply_theme_to_tab(tab)

    def _apply_theme_to_tab(self, tab):
        theme = THEMES[self.current_theme]
        tab.config(bg=theme["bg"])
        tab.text.config(
            bg=theme["bg"],
            fg=theme["fg"],
            insertbackground=theme["insert"],
            selectbackground=theme["select_bg"],
            selectforeground=theme["select_fg"]
        )
        style_name = 'monokai' if self.current_theme == 'Dark' else 'default'
        tab.highlighter.update_style(style_name)
        tab.highlighter.highlight()

    # --- Autosave ---

    def _check_autosave(self):
        if self.autosave_var.get():
            for tab_id in self.notebook.tabs():
                tab = self.nametowidget(tab_id)
                if tab.filepath and tab.text_changed:
                    try:
                        write_file(tab.filepath, tab.text.get('1.0', 'end-1c'))
                        tab.text_changed = False
                        self.update_tab_title(tab)
                    except:
                        pass
            self.update_status()
        
        self.after(30000, self._check_autosave)

    # --- Find/Replace ---
    def find_replace_dialog(self):
        tab = self.get_active_tab()
        if not tab: return
        
        dialog = tk.Toplevel(self)
        dialog.title("Find & Replace")
        dialog.transient(self)
        dialog.resizable(False, False)

        tk.Label(dialog, text="Find:").grid(row=0, column=0, padx=4, pady=4, sticky='e')
        find_entry = tk.Entry(dialog, width=30)
        find_entry.grid(row=0, column=1, padx=4, pady=4)
        
        tk.Label(dialog, text="Replace:").grid(row=1, column=0, padx=4, pady=4, sticky='e')
        replace_entry = tk.Entry(dialog, width=30)
        replace_entry.grid(row=1, column=1, padx=4, pady=4)

        options_frame = tk.Frame(dialog)
        options_frame.grid(row=2, column=0, columnspan=2, pady=4)
        
        case_var = tk.BooleanVar(value=False)
        word_var = tk.BooleanVar(value=False)
        regex_var = tk.BooleanVar(value=False)
        
        tk.Checkbutton(options_frame, text="Match Case", variable=case_var).pack(side='left', padx=4)
        tk.Checkbutton(options_frame, text="Whole Word", variable=word_var).pack(side='left', padx=4)
        tk.Checkbutton(options_frame, text="Regex", variable=regex_var).pack(side='left', padx=4)

        def do_find():
            target = find_entry.get()
            if not target: return
            
            # Find active text widget at runtime
            current_text = self.active_text()
            if not current_text: return

            nocase = not case_var.get()
            regexp = regex_var.get()
            
            if word_var.get():
                regexp = True
                if not regex_var.get():
                    target = re.escape(target)
                target = r"\\m" + target + r"\\M"

            current_text.tag_remove('match', '1.0', 'end')
            
            start = '1.0'
            count = 0
            while True:
                count_var = tk.IntVar()
                pos = current_text.search(target, start, stopindex='end', 
                                     nocase=nocase, regexp=regexp, count=count_var)
                if not pos: break
                
                match_len = count_var.get() or 1
                end = f"{pos}+{match_len}c"
                current_text.tag_add('match', pos, end)
                start = end
                count += 1
            
            current_text.tag_config('match', background='yellow', foreground='black')
            messagebox.showinfo("Find", f"Found {count} occurrence(s).")

        def do_replace():
            target = find_entry.get()
            replacement = replace_entry.get()
            if not target: return
            
            current_tab = self.get_active_tab()
            current_text = current_tab.text if current_tab else None
            if not current_text: return

            content = current_text.get('1.0', 'end-1c')
            
            flags = 0
            if not case_var.get():
                flags |= re.IGNORECASE
            
            pattern = target
            if word_var.get():
                if not regex_var.get():
                    pattern = re.escape(pattern)
                pattern = r"\\b" + pattern + r"\\b"
            elif not regex_var.get():
                pattern = re.escape(pattern)
            
            try:
                new_content = re.sub(pattern, replacement, content, flags=flags)
            except re.error as e:
                messagebox.showerror("Regex Error", f"Invalid Regex: {e}")
                return

            current_text.delete('1.0', 'end')
            current_text.insert('1.0', new_content)
            current_tab.text_changed = True
            self.update_tab_title(current_tab)
            self.update_status()
            current_tab.highlighter.highlight()
            messagebox.showinfo("Replace", "Replace complete.")

        tk.Button(dialog, text="Find All", command=do_find).grid(row=3, column=0, padx=4, pady=6)
        tk.Button(dialog, text="Replace All", command=do_replace).grid(row=3, column=1, padx=4, pady=6)
        dialog.grab_set()

if __name__ == '__main__':
    app = TextEditor()
    app.mainloop()`;

export const HIGHLIGHTER_PY_CODE = `# src/editor/highlighter.py
import tkinter as tk
from pygments import lex
from pygments.lexers import get_lexer_for_filename, PythonLexer, TextLexer
from pygments.styles import get_style_by_name

class SyntaxHighlighter:
    def __init__(self, text_widget):
        self.text_widget = text_widget
        self.lexer = PythonLexer()
        # 'default' style is good for light backgrounds (standard tkinter)
        self.style = get_style_by_name('default') 
        self._setup_tags()

    def _setup_tags(self):
        # Create tags for each token type defined in the style
        for token, opts in self.style:
            kw = {}
            # Pygments styles return hex strings without '#', or None
            if opts['color']:
                kw['foreground'] = '#' + opts['color']
            if opts['bgcolor']:
                kw['background'] = '#' + opts['bgcolor']
            
            # Apply configuration if any color is set
            if kw:
                self.text_widget.tag_configure(str(token), **kw)

    def update_style(self, style_name):
        try:
            self.style = get_style_by_name(style_name)
        except:
            self.style = get_style_by_name('default')
        self._setup_tags()

    def update_lexer(self, filename=None):
        if filename:
            try:
                self.lexer = get_lexer_for_filename(filename)
            except:
                self.lexer = TextLexer()
        else:
            # Default to Python if no file (or you could default to TextLexer)
            self.lexer = PythonLexer()

    def highlight(self):
        content = self.text_widget.get("1.0", "end-1c")
        
        # 1. Clear existing tags
        # Iterate over all defined tags and remove them from the whole text
        # This can be optimized by only removing tags in the edited range
        for tag in self.text_widget.tag_names():
            if tag.startswith("Token"):
                self.text_widget.tag_remove(tag, "1.0", "end")
        
        # 2. Apply new tags based on pygments tokens
        self.text_widget.mark_set("range_start", "1.0")
        for token, text in lex(content, self.lexer):
            self.text_widget.mark_set("range_end", f"range_start + {len(text)}c")
            
            # Map pygments token to a Tkinter tag
            self.text_widget.tag_add(str(token), "range_start", "range_end")
            
            self.text_widget.mark_set("range_start", "range_end")
`;

export const UTILS_PY_CODE = `# src/editor/utils.py
def read_file(path, encoding='utf-8'):
    with open(path, 'r', encoding=encoding) as f:
        return f.read()

def write_file(path, data, encoding='utf-8'):
    with open(path, 'w', encoding=encoding) as f:
        f.write(data)
`;

export const TEST_PY_CODE = `# src/tests/test_utils.py
import tempfile
from editor.utils import read_file, write_file
import os

def test_write_and_read_file():
    data = "Hello\\nWorld\\nThis is a test."
    with tempfile.TemporaryDirectory() as tmp:
        path = os.path.join(tmp, "sample.txt")
        write_file(path, data)
        out = read_file(path)
        assert out == data
`;

export const REQUIREMENTS_TXT_CODE = `# requirements.txt
pygments
`;

export const projectData: ProjectData = {
  summary: {
    title: "Text Editor in Python",
    domain: "Python Development Intern (Intermediate)",
    aim: "Develop a basic text editor that allows users to create, open, edit, and save text files with a simple GUI.",
    learningOutcomes: [
      "File I/O",
      "GUI development with Tkinter",
      "Event handling",
      "Basic UX",
      "Small-scale architecture",
      "Simple unit testing"
    ]
  },
  requirements: [
    { id: 'mvp-1', category: 'core', text: 'Create a new text file.', completed: false },
    { id: 'mvp-2', category: 'core', text: 'Open an existing text file (UTF-8).', completed: false },
    { id: 'mvp-3', category: 'core', text: 'Edit file contents in a multiline text area.', completed: false },
    { id: 'mvp-4', category: 'core', text: 'Save changes (Save / Save As).', completed: false },
    { id: 'mvp-5', category: 'core', text: 'Basic menus: File (New, Open, Save, Save As, Exit), Edit (Undo, Redo, Cut, Copy, Paste, Find/Replace), View (Toggle line numbers / status bar).', completed: false },
    { id: 'mvp-6', category: 'core', text: 'Show file name and modified state in window title or status bar.', completed: false },
    { id: 'mvp-7', category: 'core', text: 'Handle unsaved changes with confirmation prompt before closing.', completed: false },
    { id: 'mvp-8', category: 'core', text: 'Keyboard shortcuts for common actions (Ctrl+N, Ctrl+O, Ctrl+S, Ctrl+Shift+S, Ctrl+Q, Ctrl+F).', completed: false },
    { id: 'mvp-9', category: 'core', text: 'Word count and character count displayed in status bar (live update).', completed: false },
    { id: 'nf-1', category: 'non-functional', text: 'Clean, modular, well-documented code.', completed: false },
    { id: 'nf-2', category: 'non-functional', text: 'Favor standard library (Tkinter) — no heavy external dependencies for MVP.', completed: false },
    { id: 'nf-3', category: 'non-functional', text: 'Graceful error handling (file read/write errors).', completed: false },
    { id: 'nf-4', category: 'non-functional', text: 'Minimal, usable UI layout (resizable, supports large files reasonably).', completed: false },
    { id: 'opt-1', category: 'optional', text: 'Syntax highlighting (using pygments or manual regex-based highlighting).', completed: true },
    { id: 'opt-2', category: 'optional', text: 'Tabbed interface to edit multiple files.', completed: true },
    { id: 'opt-3', category: 'optional', text: 'Autosave and version history.', completed: true },
    { id: 'opt-4', category: 'optional', text: 'Dark/light theme toggle.', completed: true },
    { id: 'test-1', category: 'tests', text: 'read_file(path) returns expected content for a UTF-8 file.', completed: false },
    { id: 'test-2', category: 'tests', text: 'write_file(path, data) writes content correctly and read_file reads it back.', completed: false },
    { id: 'test-3', category: 'tests', text: 'UI behavior manual checklist executed (New, Open, Edit, Exit)', completed: false },
  ],
  milestones: [
    { id: 1, title: "Project Skeleton", items: ["Create repo and README", "Add requirements.txt", "Create basic app skeleton"] },
    { id: 2, title: "File Operations", items: ["Implement New, Open, Save, Save As", "Implement utils.read_file/write_file", "Unit tests for utils"] },
    { id: 3, title: "Edit Features & Status", items: ["Undo/Redo, Cut/Copy/Paste", "Find/Replace dialog", "Status bar & modified tracking"] },
    { id: 4, title: "Polishing", items: ["Keyboard shortcuts", "Menu Layout", "Resizing", "Scrollbars"] },
    { id: 5, title: "Stretch Features", items: ["Tabs", "Syntax highlighting", "Autosave", "Packaging"] },
    { id: 6, title: "Tests & Documentation", items: ["Finalize tests", "Write README", "Prepare deliverables"] },
  ],
  structure: [
    {
      name: "text-editor",
      type: "folder",
      children: [
        { name: "README.md", type: "file" },
        { name: "requirements.txt", type: "file" },
        { name: "setup.cfg", type: "file" },
        { name: "LICENSE", type: "file" },
        {
          name: "src",
          type: "folder",
          children: [
            {
              name: "editor",
              type: "folder",
              children: [
                { name: "__init__.py", type: "file" },
                { name: "main.py", type: "file" },
                { name: "gui.py", type: "file" },
                { name: "highlighter.py", type: "file" },
                { name: "utils.py", type: "file" }
              ]
            },
            {
              name: "tests",
              type: "folder",
              children: [
                { name: "test_utils.py", type: "file" },
                { name: "test_other.py", type: "file" }
              ]
            }
          ]
        },
        {
          name: "examples",
          type: "folder",
          children: [
            { name: "sample_document.txt", type: "file" }
          ]
        },
        { name: ".gitignore", type: "file" }
      ]
    }
  ],
  starterCode: [
    { filename: "src/editor/main.py", language: "python", content: MAIN_PY_CODE },
    { filename: "src/editor/highlighter.py", language: "python", content: HIGHLIGHTER_PY_CODE },
    { filename: "src/editor/utils.py", language: "python", content: UTILS_PY_CODE },
    { filename: "requirements.txt", language: "plaintext", content: REQUIREMENTS_TXT_CODE },
    { filename: "src/tests/test_utils.py", language: "python", content: TEST_PY_CODE }
  ],
  rubric: [
    { category: "Functionality", weight: "40%", details: "New/Open/Save, Find/Replace, status bar, unsaved-change handling." },
    { category: "Code Quality", weight: "20%", details: "Modularity, comments, function decomposition, docstrings." },
    { category: "Tests", weight: "10%", details: "Unit tests for utils and any pure logic." },
    { category: "UX & Polish", weight: "20%", details: "Shortcuts, menu layout, responsiveness, helpful messages." },
    { category: "Stretch", weight: "10%", details: "Syntax highlighting, tabs, autosave, packaging." },
  ]
};