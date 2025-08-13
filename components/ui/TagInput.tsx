import React, { useState } from 'react';
import { Input } from './Input.tsx';

interface TagInputProps {
  tags: string[];
  setTags: (tags: string[]) => void;
  placeholder: string;
}

const Tag: React.FC<{ text: string; onRemove: () => void }> = ({ text, onRemove }) => (
  <div className="flex items-center gap-x-1 bg-accent text-accent-foreground rounded-md pl-2 pr-1 py-0.5 text-sm">
    {text}
    <button onClick={onRemove} className="text-muted-foreground hover:text-foreground">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
    </button>
  </div>
);

export const TagInput: React.FC<TagInputProps> = ({ tags, setTags, placeholder }) => {
  const [inputValue, setInputValue] = useState('');

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && inputValue.trim()) {
      e.preventDefault();
      if (!tags.includes(inputValue.trim())) {
        setTags([...tags, inputValue.trim()]);
      }
      setInputValue('');
    } else if (e.key === 'Backspace' && !inputValue) {
        removeTag(tags.length - 1);
    }
  };

  const removeTag = (indexToRemove: number) => {
    setTags(tags.filter((_, index) => index !== indexToRemove));
  };

  return (
    <div className="flex flex-wrap items-center gap-2 p-2 border border-input rounded-md bg-background">
      {tags.map((tag, index) => (
        <Tag key={index} text={tag} onRemove={() => removeTag(index)} />
      ))}
      <Input
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={tags.length === 0 ? placeholder : ''}
        className="flex-1 h-auto p-0 bg-transparent border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
      />
    </div>