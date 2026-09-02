"use client";

import React, { useEffect } from "react";
import { Button } from "./button";
import { Printer } from "lucide-react";

interface PrintableTokenProps {
  mrn: string;
  patientName: string;
  date: string;
  clinicName: string;
}

export function PrintableToken({ mrn, patientName, date, clinicName }: PrintableTokenProps) {
  
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex flex-col items-center gap-6">
      {/* 
        This div is only styled specifically for printing via the global .thermal-print class.
        In browser view, it looks like a standard receipt preview.
      */}
      <div className="thermal-print border border-dashed border-gray-400 bg-white p-4 w-72 text-center flex flex-col items-center">
        <h2 className="font-bold text-lg mb-1 uppercase">{clinicName}</h2>
        <p className="text-xs mb-4">Patient Registration Token</p>
        
        <div className="w-full border-t border-black mb-4"></div>
        
        <p className="text-sm">Patient Name</p>
        <p className="font-bold text-md mb-3">{patientName}</p>
        
        <p className="text-sm">Medical Record Number (MRN)</p>
        <p className="font-bold text-xl mb-4 tracking-wider">{mrn}</p>
        
        <div className="w-full border-t border-black mb-3"></div>
        
        <p className="text-xs">{new Date(date).toLocaleString()}</p>
      </div>

      <Button onClick={handlePrint} className="no-print w-full flex items-center justify-center gap-2">
        <Printer className="h-4 w-4" />
        Print Queue Token
      </Button>
    </div>
  );
}
