"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Result {
  traded: number;
  charges: number;
  net: number;
}
const chargesData = [
  {
    type: "Brokerage",
    equityDelivery: "₹20 per executed order",
    equityIntraday: "₹20 per executed order or 0.1% (whichever is lower)",
    equityFutures: "₹20 per executed order or 0.05% (whichever is lower)",
    equityOptions: "Flat ₹20 per executed order",
  },
  {
    type: "STT/CTT (From 1st April 2023)",
    equityDelivery: "0.1% on buy & sell",
    equityIntraday: "0.025% on sell side",
    equityFutures: "0.0125% on sell-side",
    equityOptions: "0.0625% on sell side (on premium)",
  },
  {
    type: "Transaction Charges",
    equityDelivery: "0.00322% NSE / BSE vary",
    equityIntraday: "0.00322% NSE / BSE vary",
    equityFutures: "0.00188% NSE / BSE vary",
    equityOptions: "0.0495% on premium",
  },
  {
    type: "Clearing Charges",
    equityDelivery: "₹0",
    equityIntraday: "₹0",
    equityFutures: "₹0",
    equityOptions: "₹0",
  },
  {
    type: "DP Charges",
    equityDelivery: "₹20 per scrip per day only on sell",
    equityIntraday: "₹0",
    equityFutures: "₹0",
    equityOptions: "₹0",
  },
  {
    type: "State Stamp Duty",
    equityDelivery: "0.015% or ₹1500 / crore",
    equityIntraday: "0.003% or ₹300 / crore",
    equityFutures: "0.002% or ₹200 / crore",
    equityOptions: "0.003% or ₹300 / crore",
  },
  {
    type: "SEBI Turnover Fees",
    equityDelivery: "₹10/crore",
    equityIntraday: "₹10/crore",
    equityFutures: "₹10/crore",
    equityOptions: "₹10/crore",
  },
  {
    type: "GST",
    equityDelivery: "18% on brokerage + transaction + demat + IPFT",
    equityIntraday: "18% on brokerage + transaction + demat + IPFT",
    equityFutures: "18% on brokerage + transaction + demat + IPFT",
    equityOptions: "18% on brokerage + transaction + demat + IPFT",
  },
];

export default function ChargesCalculator() {
  const [entry, setEntry] = useState<number | "">("");
  const [exit, setExit] = useState<number | "">("");
  const [quantity, setQuantity] = useState<number | "">("");
  const [type, setType] = useState("Equity Delivery");
  const [result, setResult] = useState<Result | null>(null);

  const handleInputChange = (
    setter: React.Dispatch<React.SetStateAction<number | "">>,
    value: string
  ) => {
    setter(value === "" ? "" : Number(value));
  };

  const calculateCharges = () => {
    if (!entry || !exit || !quantity) return;

    const traded = entry * quantity;

    let brokerage = 0,
      stt = 0,
      transaction = 0,
      clearing = 0,
      dp = 0,
      stampDuty = 0,
      sebi = 0,
      gst = 0;

    switch (type) {
      case "Equity Delivery":
        brokerage = 20;
        stt = traded * 0.001; // 0.1%
        transaction = traded * 0.0000322;
        clearing = 0;
        dp = 20;
        stampDuty = traded * 0.00015;
        sebi = traded * 0.000002;
        break;
      case "Equity Intraday":
        brokerage = Math.min(traded * 0.001, 20);
        stt = traded * 0.00025; // sell side
        transaction = traded * 0.0000322;
        clearing = 0;
        dp = 0;
        stampDuty = traded * 0.00003;
        sebi = traded * 0.000002;
        break;
      case "Equity Futures":
        brokerage = Math.min(traded * 0.0005, 20);
        stt = traded * 0.000125; // sell side
        transaction = traded * 0.0000188;
        clearing = 0;
        dp = 0;
        stampDuty = traded * 0.00002;
        sebi = traded * 0.000002;
        break;
      case "Equity Options":
        brokerage = 20;
        stt = traded * 0.000625;
        transaction = traded * 0.000495;
        clearing = 0;
        dp = 0;
        stampDuty = traded * 0.00003;
        sebi = traded * 0.000002;
        break;
    }

    gst = 0.18 * (brokerage + transaction + clearing + dp);
    const totalCharges =
      brokerage + stt + transaction + clearing + dp + stampDuty + sebi + gst;

    const net = (exit - entry) * quantity - totalCharges;

    setResult({ traded, charges: totalCharges, net });
  };



  return (
    <Card className="glass-card">
      <CardHeader className="flex justify-between items-center">
        <CardTitle className="text-sm font-medium">Upstox Charges</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-xs text-muted-foreground mb-4">
          Fees charged by Upstox: 20 Rs per order + 18% GST per order.
        </p>
        <p className="text-xs text-muted-foreground mt-0">Note: 10 Rs per order may be deducted in case </p>
        <div className="flex flex-col">
        {/* Button to open Charges Table Dialog */}
        <Dialog >
          <DialogTrigger asChild>
            <Button variant="outline" className="mb-4">
              View Charges Table
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-3xl">
            <DialogHeader>
              <DialogTitle>Upstox Charges Table</DialogTitle>
            </DialogHeader>

            <div className="overflow-x-auto mt-2">
              <table className="table-auto border-collapse border w-full text-sm">
                <thead>
                  <tr className="">
                    <th className="border px-2 py-1">Type</th>
                    <th className="border px-2 py-1">Equity Delivery</th>
                    <th className="border px-2 py-1">Equity Intraday</th>
                    <th className="border px-2 py-1">Equity Futures</th>
                    <th className="border px-2 py-1">Equity Options</th>
                  </tr>
                </thead>
                <tbody>
                  {chargesData.map((row, idx) => (
                    <tr key={idx}>
                      <td className="border px-2 py-1 font-medium">{row.type}</td>
                      <td className="border px-2 py-1">{row.equityDelivery}</td>
                      <td className="border px-2 py-1">{row.equityIntraday}</td>
                      <td className="border px-2 py-1">{row.equityFutures}</td>
                      <td className="border px-2 py-1">{row.equityOptions}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </DialogContent>
        </Dialog>

        {/* Trade Calculator */}
        <Dialog>
          <DialogTrigger asChild>
            <Button>Calculate Charges</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[400px]">
            <DialogHeader>
              <DialogTitle>Trade Calculator</DialogTitle>
            </DialogHeader>

            <div className="space-y-3 mt-2">
              <div>
                <label className="text-xs">Entry Price</label>
                <Input
                  type="number"
                  value={entry}
                  placeholder="0"
                  onFocus={() => entry === 0 && setEntry("")}
                  onChange={(e) => handleInputChange(setEntry, e.target.value)}
                />
              </div>

              <div>
                <label className="text-xs">Exit Price</label>
                <Input
                  type="number"
                  value={exit}
                  placeholder="0"
                  onFocus={() => exit === 0 && setExit("")}
                  onChange={(e) => handleInputChange(setExit, e.target.value)}
                />
              </div>

              <div>
                <label className="text-xs">Quantity</label>
                <Input
                  type="number"
                  value={quantity}
                  placeholder="0"
                  onFocus={() => quantity === 0 && setQuantity("")}
                  onChange={(e) => handleInputChange(setQuantity, e.target.value)}
                />
              </div>

              <div>
                <label className="text-xs">Trade Type</label>
                <Select onValueChange={(val) => setType(val)} defaultValue={type}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Trade Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Equity Delivery">Equity Delivery</SelectItem>
                    <SelectItem value="Equity Intraday">Equity Intraday</SelectItem>
                    <SelectItem value="Equity Futures">Equity Futures</SelectItem>
                    <SelectItem value="Equity Options">Equity Options</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <DialogFooter className="mt-4 flex flex-col gap-2">
              <Button onClick={calculateCharges}>Calculate</Button>
              {result && (
                <div className="space-y-1 text-sm border-t pt-2">
                  <p>Total Traded: ₹{result.traded.toFixed(2)}</p>
                  <p>Charges: ₹{result.charges.toFixed(2)}</p>
                  <p className={result.net >= 0 ? "text-green-600" : "text-red-600"}>
                    Net {result.net >= 0 ? "Profit" : "Loss"}: ₹{result.net.toFixed(2)}
                  </p>
                </div>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>
        </div>
      </CardContent>
    </Card>
  );
}
