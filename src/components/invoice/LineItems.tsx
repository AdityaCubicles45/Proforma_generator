"use client";

import React from "react";
import { Plus, Trash2 } from "lucide-react";
import { EditableField } from "./EditableField";
import { formatCurrency } from "@/lib/utils";

interface LineItem {
    id: string;
    description: string;
    rate: number | string;
    quantity: number | string;
}

interface LineItemsProps {
    items: LineItem[];
    onItemsChange: (items: LineItem[]) => void;
    currency: string;
}

export function LineItems({
    items,
    onItemsChange,
    currency,
}: LineItemsProps) {
    const handleItemChange = (
        id: string,
        field: keyof LineItem,
        value: string | number
    ) => {
        const newItems = items.map((item) => {
            if (item.id === id) {
                return { ...item, [field]: value };
            }
            return item;
        });
        onItemsChange(newItems);
    };

    const addItem = () => {
        const newItem: LineItem = {
            id: Math.random().toString(36).substr(2, 9),
            description: "New Item",
            rate: 0,
            quantity: 1,
        };
        onItemsChange([...items, newItem]);
    };

    const removeItem = (id: string) => {
        onItemsChange(items.filter((item) => item.id !== id));
    };

    return (
        <div className="w-full">
            <div className="flex border-b-2 border-blue-600 pb-2 mb-4 font-semibold text-blue-600 text-sm uppercase">
                <div className="flex-1">Description</div>
                <div className="w-32 text-center">Rate</div>
                <div className="w-24 text-center">Qty</div>
                <div className="w-32 text-center">Amount</div>
                <div className="w-8"></div>
            </div>

            <div className="space-y-4">
                {items.map((item) => (
                    <div key={item.id} className="flex items-center group">
                        <div className="flex-1 pr-4">
                            <EditableField
                                as="div"
                                type="textarea"
                                value={item.description}
                                onChange={(val) => handleItemChange(item.id, "description", val)}
                                className="font-medium text-gray-800 w-full resize-none whitespace-pre-wrap"
                            />
                        </div>
                        <div className="w-32 text-center">
                            <EditableField
                                value={item.rate}
                                onChange={(val) => handleItemChange(item.id, "rate", val)}
                                type="number"
                                className="w-24 text-center inline-block [&::-webkit-inner-spin-button]:appearance-none"
                            />
                        </div>
                        <div className="w-24 text-center">
                            <EditableField
                                value={item.quantity}
                                onChange={(val) => handleItemChange(item.id, "quantity", val)}
                                type="number"
                                className="w-16 text-center inline-block [&::-webkit-inner-spin-button]:appearance-none"
                            />
                        </div>
                        <div className="w-32 text-center font-medium">
                            {formatCurrency((Number(item.rate) || 0) * (Number(item.quantity) || 0), currency)}
                        </div>
                        <div className="w-8 flex justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                                onClick={() => removeItem(item.id)}
                                className="text-red-500 hover:text-red-700 p-1"
                                title="Remove Item"
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            <button
                onClick={addItem}
                className="mt-6 flex items-center text-blue-600 hover:text-blue-800 font-medium text-sm transition-colors"
            >
                <Plus size={16} className="mr-1" />
                Add Line Item
            </button>
        </div>
    );
}
