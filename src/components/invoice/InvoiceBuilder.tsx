"use client";

import React, { useState, useRef } from "react";
import { Download, Share2, FileText, ChevronDown } from "lucide-react";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import { EditableField } from "./EditableField";
import { LineItems } from "./LineItems";
import { formatCurrency } from "@/lib/utils";

interface InvoiceData {
    invoiceNumber: string;
    dateIssued: string;
    dueDate: string;
    sender: {
        name: string;
        address: string;
        phone: string;
        gst: string;
    };
    client: {
        name: string;
        address: string;
        phone: string;
        gst: string;
    };
    items: Array<{
        id: string;
        description: string;
        rate: number | string;
        quantity: number | string;
    }>;
    taxRate: number | string;
    discount: number | string;
    deposit: number | string;
    currency: string;
    logo: string | null;
    signature: string | null;
    signatoryName: string;
    signatoryTitle: string;
    notes: string;
    paymentMode?: string;
    paymentRef?: string;
}

export default function InvoiceBuilder() {
    const invoiceRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const signatureInputRef = useRef<HTMLInputElement>(null);
    const [data, setData] = useState<InvoiceData>({
        invoiceNumber: "INV-10012",
        dateIssued: "2024-03-26",
        dueDate: "2024-04-25",
        sender: {
            name: "YOUR COMPANY",
            address: "1234 Your Street\nCity, California\n90210\nUnited States",
            phone: "1-888-123-4567",
            gst: "GSTIN: XXXXXXXXXX",
        },
        client: {
            name: "Your Client",
            address: "1234 Clients Street\nCity, California\n90210\nUnited States",
            phone: "1-888-123-8910",
            gst: "GSTIN: YYYYYYYYYY",
        },
        items: [
            {
                id: "1",
                description: "Services\nCost of various services.",
                rate: 55.0,
                quantity: 10,
            },
            {
                id: "2",
                description: "Consulting\nConsultant for your business.",
                rate: 75.0,
                quantity: 15,
            },
            {
                id: "3",
                description: "Materials\nCost of materials and supplies to complete job.",
                rate: 123.39,
                quantity: 1,
            },
        ],
        taxRate: 10, // Example 10% tax
        discount: 179.84, // Fixed amount for now, or percentage logic
        deposit: 169.95,
        currency: "USD",
        logo: null,
        signature: null,
        signatoryName: "Aaditya Singh",
        signatoryTitle: "Founder - DotSlashLab",
        notes: "Thank you for your business!",
        paymentMode: "UPI",
        paymentRef: "",
    });

    const updateSender = (field: string, value: string) => {
        setData({ ...data, sender: { ...data.sender, [field]: value } });
    };

    const updateClient = (field: string, value: string) => {
        setData({ ...data, client: { ...data.client, [field]: value } });
    };

    const updateItems = (newItems: any[]) => {
        setData({ ...data, items: newItems });
    };

    const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setData({ ...data, logo: reader.result as string });
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSignatureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setData({ ...data, signature: reader.result as string });
            };
            reader.readAsDataURL(file);
        }
    };

    const calculateSubtotal = () => {
        return data.items.reduce((acc, item) => acc + (Number(item.rate) || 0) * (Number(item.quantity) || 0), 0);
    };

    const subtotal = calculateSubtotal();
    const discountAmount = Number(data.discount) || 0;
    const taxRateVal = Number(data.taxRate) || 0;
    const depositAmount = Number(data.deposit) || 0;

    const taxAmount = (subtotal - discountAmount) * (taxRateVal / 100);
    const total = subtotal - discountAmount + taxAmount;
    const amountDue = total - depositAmount;

    const handleDownloadPdf = async () => {
        if (!invoiceRef.current) return;

        try {
            const canvas = await html2canvas(invoiceRef.current, {
                scale: 2, // Higher resolution
                useCORS: true,
                logging: true,
            } as any);

            const imgData = canvas.toDataURL("image/jpeg", 1.0);
            const pdf = new jsPDF({
                orientation: "portrait",
                unit: "mm",
                format: "a4",
            });

            const imgWidth = 210; // A4 width in mm
            const imgHeight = (canvas.height * imgWidth) / canvas.width;

            pdf.addImage(imgData, "JPEG", 0, 0, imgWidth, imgHeight);
            pdf.save(`Invoice-${data.invoiceNumber}.pdf`);
        } catch (error: any) {
            console.error("Error generating PDF:", error);
            alert(`Failed to generate PDF: ${error.message}`);
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 py-10 px-4 flex justify-center">
            <div className="w-full max-w-4xl bg-white shadow-xl rounded-lg overflow-hidden">
                {/* Toolbar */}
                <div className="bg-gray-800 text-white p-4 flex justify-between items-center no-print">
                    <div className="flex items-center gap-2">
                        <FileText className="text-blue-400" />
                        <h1 className="font-bold text-lg">Proforma Invoice Generator</h1>
                    </div>
                    <div className="flex gap-4 relative z-20 items-center">
                        <button
                            onClick={handleDownloadPdf}
                            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded transition-colors"
                        >
                            <Download size={18} />
                            Download PDF
                        </button>
                        <div className="flex items-center gap-2 bg-gray-700 px-3 py-2 rounded hover:bg-gray-600 transition-colors relative">
                            <span className="text-sm font-medium text-gray-300">Currency:</span>
                            <div className="relative flex items-center">
                                <select
                                    value={data.currency}
                                    onChange={(e) => setData({ ...data, currency: e.target.value })}
                                    className="bg-transparent text-white border-none outline-none cursor-pointer appearance-none pr-6 font-bold z-10 relative"
                                    style={{ backgroundImage: 'none' }}
                                >
                                    <option value="USD">USD ($)</option>
                                    <option value="EUR">EUR (€)</option>
                                    <option value="GBP">GBP (£)</option>
                                    <option value="INR">INR (₹)</option>
                                    <option value="CAD">CAD ($)</option>
                                    <option value="AUD">AUD ($)</option>
                                    <option value="JPY">JPY (¥)</option>
                                </select>
                                <ChevronDown size={14} className="absolute right-0 text-gray-400 z-0 pointer-events-none" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Invoice Preview */}
                <div ref={invoiceRef} className="p-10 md:p-16 text-gray-800 bg-white min-h-[1100px]">
                    {/* Header Section */}
                    <div className="mb-12 text-center">
                        <h1 className="text-5xl font-bold text-black mb-4">Proforma Invoice</h1>
                    </div>

                    {/* Logo Section */}
                    <div className="mb-8">
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleLogoUpload}
                            ref={fileInputRef}
                            className="hidden"
                        />
                        <div
                            onClick={() => fileInputRef.current?.click()}
                            className="cursor-pointer group relative w-40 h-20 border-2 border-dashed border-gray-300 rounded flex items-center justify-center hover:border-blue-500 transition-colors"
                        >
                            {data.logo ? (
                                <img src={data.logo} alt="Company Logo" className="max-w-full max-h-full object-contain" />
                            ) : (
                                <div className="text-center text-gray-400 text-xs">
                                    <p>+ Add Logo</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Addresses Row */}
                    <div className="flex flex-col md:flex-row justify-between mb-12 gap-8">
                        {/* FROM Section */}
                        <div className="w-full md:w-1/2">
                            <h3 className="text-blue-600 font-semibold text-sm mb-2 uppercase tracking-wide">From</h3>
                            <div className="font-medium text-lg mb-1">
                                <EditableField
                                    value={data.sender.name}
                                    onChange={(val) => updateSender("name", val)}
                                    className="font-bold uppercase tracking-wide"
                                />
                            </div>
                            <div className="text-sm text-gray-600 whitespace-pre-line leading-relaxed">
                                <EditableField
                                    value={data.sender.address}
                                    onChange={(val) => updateSender("address", val)}
                                    type="textarea"
                                    className="text-left"
                                />
                                <div className="mt-1 space-y-1">
                                    <EditableField
                                        as="div"
                                        value={data.sender.phone}
                                        onChange={(val) => updateSender("phone", val)}
                                        placeholder="Mobile No."
                                    />
                                    <EditableField
                                        as="div"
                                        value={data.sender.gst}
                                        onChange={(val) => updateSender("gst", val)}
                                        placeholder="GST No / Tax No."
                                    />
                                </div>
                            </div>
                        </div>

                        {/* BILLED TO Section */}
                        <div className="w-full md:w-1/2 md:text-right">
                            <h3 className="text-blue-600 font-semibold text-sm mb-2 uppercase tracking-wide">Billed To</h3>
                            <div className="font-medium text-lg mb-1">
                                <EditableField
                                    value={data.client.name}
                                    onChange={(val) => updateClient("name", val)}
                                    className="md:text-right"
                                />
                            </div>
                            <div className="text-sm text-gray-600 whitespace-pre-line leading-relaxed">
                                <EditableField
                                    value={data.client.address}
                                    onChange={(val) => updateClient("address", val)}
                                    type="textarea"
                                    className="md:text-right"
                                />
                                <div className="mt-1 space-y-1">
                                    <EditableField
                                        as="div"
                                        value={data.client.phone}
                                        onChange={(val) => updateClient("phone", val)}
                                        className="md:text-right"
                                        placeholder="Mobile No."
                                    />
                                    <EditableField
                                        as="div"
                                        value={data.client.gst}
                                        onChange={(val) => updateClient("gst", val)}
                                        className="md:text-right"
                                        placeholder="GST No / Tax No."
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Metadata Row */}
                    <div className="flex flex-col md:flex-row justify-between items-start mb-12 gap-8 border-t border-gray-100 pt-8">
                        <div>
                            <h3 className="text-blue-600 font-semibold text-sm uppercase">Date Issued</h3>
                            <EditableField
                                value={data.dateIssued}
                                onChange={(val) => setData({ ...data, dateIssued: val })}
                                type="date"
                                className="font-medium"
                            />
                        </div>
                        <div>
                            <h3 className="text-blue-600 font-semibold text-sm uppercase">Invoice Number</h3>
                            <EditableField
                                value={data.invoiceNumber}
                                onChange={(val) => setData({ ...data, invoiceNumber: val })}
                                className="font-medium block"
                            />
                        </div>
                        <div>
                            <h3 className="text-blue-600 font-semibold text-sm uppercase">Due Date</h3>
                            <EditableField
                                value={data.dueDate}
                                onChange={(val) => setData({ ...data, dueDate: val })}
                                type="date"
                                className="font-medium"
                            />
                        </div>
                        <div className="text-right">
                            <h3 className="text-blue-600 font-semibold text-sm uppercase">Amount Due</h3>
                            <div className="font-bold text-xl">{formatCurrency(amountDue, data.currency)}</div>
                        </div>
                    </div>

                    {/* Line Items */}
                    <div className="mb-8">
                        <LineItems
                            items={data.items}
                            onItemsChange={updateItems}
                            currency={data.currency}
                        />
                    </div>

                    {/* Totals Section */}
                    <div className="flex justify-end mb-16">
                        <div className="w-full md:w-1/2 lg:w-1/3 space-y-3">
                            <div className="flex justify-between text-sm">
                                <span className="font-semibold text-gray-600">Subtotal</span>
                                <span className="font-medium text-gray-900">{formatCurrency(subtotal, data.currency)}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="font-semibold text-gray-600">Discount</span>
                                <div className="text-red-500 flex items-center justify-end gap-1">
                                    <span>-</span>
                                    <EditableField
                                        value={data.discount}
                                        onChange={(val) => setData({ ...data, discount: val })}
                                        type="number"
                                        className="text-right w-20 inline-block [&::-webkit-inner-spin-button]:appearance-none"
                                        placeholder="0"
                                    />
                                </div>
                            </div>
                            <div className="flex justify-between text-sm">
                                <div className="flex items-center gap-1">
                                    <span className="font-semibold text-gray-600">Tax</span>
                                    <span className="text-gray-500 text-xs">(</span>
                                    <EditableField
                                        value={data.taxRate}
                                        onChange={(val) => setData({ ...data, taxRate: val })}
                                        type="number"
                                        className="w-8 text-center inline-block [&::-webkit-inner-spin-button]:appearance-none border-b border-gray-300"
                                        placeholder="0"
                                    />
                                    <span className="text-gray-500 text-xs">%)</span>
                                </div>
                                <span className="text-gray-900">+{formatCurrency(taxAmount, data.currency)}</span>
                            </div>
                            <div className="border-t pt-3 flex justify-between items-center">
                                <span className="font-bold text-gray-800">Total</span>
                                <span className="font-bold text-xl text-gray-900">{formatCurrency(total, data.currency)}</span>
                            </div>
                            <div className="flex justify-between text-sm pt-2">
                                <span className="font-semibold text-gray-600">Advance / Deposit</span>
                                <EditableField
                                    value={data.deposit}
                                    onChange={(val) => setData({ ...data, deposit: val })}
                                    type="number"
                                    className="text-right w-24 inline-block [&::-webkit-inner-spin-button]:appearance-none"
                                    placeholder="0"
                                />
                            </div>

                            {/* Payment Details (Conditional) */}
                            {Number(data.deposit) > 0 && (
                                <div className="pt-2 space-y-2 border-t border-gray-100 mt-2">
                                    <div className="flex justify-between text-sm items-center">
                                        <span className="font-semibold text-gray-600 text-xs">Payment Mode</span>
                                        <select
                                            value={data.paymentMode}
                                            onChange={(e) => setData({ ...data, paymentMode: e.target.value })}
                                            className="text-right text-xs border-b border-gray-300 focus:outline-none bg-transparent cursor-pointer"
                                        >
                                            <option value="">Select</option>
                                            <option value="UPI">UPI</option>
                                            <option value="Wire">Wire</option>
                                            <option value="NEFT">NEFT</option>
                                            <option value="RTGS">RTGS</option>
                                            <option value="IMPS">IMPS</option>
                                            <option value="Crypto">Crypto</option>
                                        </select>
                                    </div>
                                    <div className="flex justify-between text-sm items-center">
                                        <span className="font-semibold text-gray-600 text-xs">Ref No.</span>
                                        <EditableField
                                            value={data.paymentRef || ""}
                                            onChange={(val) => setData({ ...data, paymentRef: val })}
                                            className="text-right text-xs min-w-[3rem]"
                                            placeholder="Ref #"
                                        />
                                    </div>
                                </div>
                            )}

                            <div className="border-t border-blue-600 pt-3 flex justify-between items-center mt-4">
                                <span className="font-bold text-gray-800">Amount Due</span>
                                <span className="font-bold text-xl text-gray-900">{formatCurrency(amountDue, data.currency)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Footer Section: Notes & Signatory */}
                    <div className="mt-auto flex flex-col md:flex-row justify-between items-end gap-8 pt-8 border-t border-gray-100">
                        {/* Notes */}
                        <div className="w-full md:w-1/2">
                            <h3 className="text-blue-600 font-semibold text-sm mb-2 uppercase tracking-wide">Notes</h3>
                            <EditableField
                                value={data.notes}
                                onChange={(val) => setData({ ...data, notes: val })}
                                className="text-sm text-gray-600 italic w-full block min-h-[4rem]"
                                type="textarea"
                            />
                        </div>

                        {/* Authorized Signatory */}
                        <div className="w-full md:w-1/3 text-right flex flex-col items-end">
                            <h3 className="font-bold text-gray-900 mb-4">Authorized Signatory</h3>

                            {/* Signature Upload */}
                            <div className="mb-2 w-48 h-20 border-b border-gray-300 flex items-center justify-center relative group">
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleSignatureUpload}
                                    ref={signatureInputRef}
                                    className="hidden"
                                />
                                <div
                                    onClick={() => signatureInputRef.current?.click()}
                                    className="cursor-pointer w-full h-full flex items-center justify-center"
                                >
                                    {data.signature ? (
                                        <img src={data.signature} alt="Signature" className="max-w-full max-h-full object-contain" />
                                    ) : (
                                        <span className="text-xs text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">
                                            Click to upload signature
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Signatory Name & Title */}
                            <div className="w-full">
                                <div className="font-bold text-gray-900">
                                    <EditableField
                                        value={data.signatoryName}
                                        onChange={(val) => setData({ ...data, signatoryName: val })}
                                        className="text-right block w-full"
                                    />
                                </div>
                                <div className="text-sm text-gray-600">
                                    <EditableField
                                        value={data.signatoryTitle}
                                        onChange={(val) => setData({ ...data, signatoryTitle: val })}
                                        className="text-right block w-full"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
