/**
 * Code Editor Component using Monaco Editor
 */
import React, { useRef, useEffect } from 'react';
import Editor, { OnMount } from '@monaco-editor/react';
import type * as Monaco from 'monaco-editor';
import { useAppDispatch, useAppSelector } from '@/store';
import { setCode } from '@/store/slices/roomSlice';
import {
  setCursorPosition,
  fetchAutocompleteSuggestions,
  clearSuggestions,
} from '@/store/slices/editorSlice';

interface CodeEditorProps {
  onCodeChange: (code: string, cursorPosition?: number) => void;
  onCursorChange: (position: number) => void;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  onCodeChange,
  onCursorChange,
}) => {
  const dispatch = useAppDispatch();
  const { code, language } = useAppSelector((state) => state.room);
  const { theme, fontSize, minimap, lineNumbers } = useAppSelector(
    (state) => state.editor
  );

  const editorRef = useRef<Monaco.editor.IStandaloneCodeEditor | null>(null);
  const autocompleteTimeoutRef = useRef<number | null>(null);

  // Handle editor mount
  const handleEditorMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;

    // Focus editor
    editor.focus();

    // Listen for cursor position changes
    editor.onDidChangeCursorPosition((e) => {
      const position = editor.getModel()?.getOffsetAt(e.position) || 0;
      dispatch(setCursorPosition(position));
      onCursorChange(position);
    });

    // Listen for content changes
    editor.onDidChangeModelContent(() => {
      const value = editor.getValue();
      const position = editor.getModel()?.getOffsetAt(editor.getPosition()!) || 0;

      dispatch(setCode(value));
      onCodeChange(value, position);

      // Trigger autocomplete with debounce
      if (autocompleteTimeoutRef.current) {
        clearTimeout(autocompleteTimeoutRef.current);
      }

      autocompleteTimeoutRef.current = window.setTimeout(() => {
        dispatch(
          fetchAutocompleteSuggestions({
            code: value,
            cursor_position: position,
            language,
          })
        );
      }, 600); // 600ms debounce as per requirements
    });

    // Setup keybindings
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
      console.log('Save triggered (Ctrl/Cmd + S)');
      // Could implement save functionality here
    });
  };

  // Update editor value when code changes from external source
  useEffect(() => {
    if (editorRef.current) {
      const currentValue = editorRef.current.getValue();
      if (currentValue !== code) {
        const position = editorRef.current.getPosition();
        editorRef.current.setValue(code);
        if (position) {
          editorRef.current.setPosition(position);
        }
      }
    }
  }, [code]);

  return (
    <div className="editor-container" style={{ height: '100%', width: '100%' }}>
      <Editor
        height="100%"
        defaultLanguage={language}
        language={language}
        value={code}
        theme={theme}
        onMount={handleEditorMount}
        options={{
          fontSize,
          minimap: { enabled: minimap },
          lineNumbers: lineNumbers ? 'on' : 'off',
          scrollBeyondLastLine: false,
          automaticLayout: true,
          tabSize: 2,
          wordWrap: 'on',
          formatOnPaste: true,
          formatOnType: true,
          autoIndent: 'full',
          quickSuggestions: true,
          suggestOnTriggerCharacters: true,
          acceptSuggestionOnEnter: 'on',
          snippetSuggestions: 'top',
          padding: { top: 16, bottom: 16 },
        }}
      />
    </div>
  );
};