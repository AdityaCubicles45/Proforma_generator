"use client";

import React, { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface EditableFieldProps {
    value: string | number;
    onChange: (value: string) => void;
    className?: string;
    placeholder?: string;
    type?: "text" | "number" | "date" | "textarea";
    as?: "span" | "h1" | "h2" | "h3" | "p" | "div";
}

export function EditableField({
    value,
    onChange,
    className,
    placeholder = "",
    type = "text",
    as: Component = "span",
}: EditableFieldProps) {
    const [isEditing, setIsEditing] = useState(false);
    const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);

    useEffect(() => {
        if (isEditing && inputRef.current) {
            inputRef.current.focus();
        }
    }, [isEditing]);

    const handleBlur = () => {
        setIsEditing(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && type !== "textarea") {
            setIsEditing(false);
        }
    };

    if (isEditing) {
        if (type === "textarea") {
            return (
                <textarea
                    ref={inputRef as React.RefObject<HTMLTextAreaElement>}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    onBlur={handleBlur}
                    onKeyDown={handleKeyDown}
                    className={cn(
                        "bg-transparent border-b border-gray-300 focus:outline-none focus:border-blue-500 w-full resize-none",
                        className
                    )}
                    rows={3}
                />
            );
        }

        return (
            <input
                ref={inputRef as React.RefObject<HTMLInputElement>}
                type={type}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                onBlur={handleBlur}
                onKeyDown={handleKeyDown}
                className={cn(
                    "bg-transparent border-b border-gray-300 focus:outline-none focus:border-blue-500 w-full",
                    className
                )}
            />
        );
    }

    return (
        <Component
            onClick={() => setIsEditing(true)}
            className={cn(
                "cursor-text hover:bg-gray-50 rounded px-1 -mx-1 transition-colors empty:before:content-[attr(data-placeholder)] empty:before:text-gray-400",
                className
            )}
            data-placeholder={placeholder}
        >
            {value}
        </Component>
    );
}
