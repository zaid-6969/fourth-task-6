import { Editor } from "@tinymce/tinymce-react";

const TextEditor = ({ value, onChange }) => {
  return (
    <Editor
      apiKey='VITE_TINYMCE_API_KEY=your_new_key_here'
      value={value}
      onEditorChange={onChange}
      init={{
        height: 200,
        menubar: false,
        skin: "oxide-dark",
        content_css: "dark",
        plugins: "lists link code table wordcount",
        toolbar:
          "undo redo | bold italic underline | bullist numlist | link | code",
        placeholder: "Describe the issue…",
      }}
    />
  );
};

export default TextEditor;
