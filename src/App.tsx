import React, { useState, useMemo } from 'react';
import { 
  Calculator, 
  Wallet, 
  TrendingDown, 
  PieChart, 
  Info, 
  ChevronRight,
  Download,
  Share2,
  RefreshCw
} from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from './lib/utils';

// --- Constants & Logic ---

// SOCSO Contribution (Category 1 - Employment Injury and Invalidity Scheme)
// Based on 2024 rates with RM6,000 ceiling
const calculateSOCSO = (gross: number) => {
  if (gross <= 0) return { employee: 0, employer: 0 };
  const cappedGross = Math.min(gross, 6000);
  // Employee: ~0.5%, Employer: ~1.75%
  return {
    employee: Math.min(cappedGross * 0.005, 29.75),
    employer: Math.min(cappedGross * 0.0175, 104.35)
  };
};

// EIS Contribution
// Based on 2024 rates with RM6,000 ceiling
const calculateEIS = (gross: number) => {
  if (gross <= 0) return { employee: 0, employer: 0 };
  const cappedGross = Math.min(gross, 6000);
  // Employee: 0.2%, Employer: 0.2%
  return {
    employee: Math.min(cappedGross * 0.002, 11.90),
    employer: Math.min(cappedGross * 0.002, 11.90)
  };
};

// Simplified PCB (Monthly Tax Deduction)
const calculatePCB = (taxableIncome: number, maritalStatus: string, children: number) => {
  const annualTaxable = taxableIncome * 12;
  
  let totalRelief = 9000;
  if (maritalStatus === 'married') totalRelief += 4000;
  totalRelief += children * 2000;
  
  const netAnnualTaxable = Math.max(0, annualTaxable - totalRelief);
  
  let annualTax = 0;
  if (netAnnualTaxable <= 5000) {
    annualTax = 0;
  } else if (netAnnualTaxable <= 20000) {
    annualTax = (netAnnualTaxable - 5000) * 0.01;
  } else if (netAnnualTaxable <= 35000) {
    annualTax = 150 + (netAnnualTaxable - 20000) * 0.03;
  } else if (netAnnualTaxable <= 50000) {
    annualTax = 600 + (netAnnualTaxable - 35000) * 0.06;
  } else if (netAnnualTaxable <= 70000) {
    annualTax = 1500 + (netAnnualTaxable - 50000) * 0.11;
  } else if (netAnnualTaxable <= 100000) {
    annualTax = 3700 + (netAnnualTaxable - 70000) * 0.19;
  } else if (netAnnualTaxable <= 400000) {
    annualTax = 9400 + (netAnnualTaxable - 100000) * 0.25;
  } else if (netAnnualTaxable <= 600000) {
    annualTax = 84400 + (netAnnualTaxable - 400000) * 0.26;
  } else {
    annualTax = 136400 + (netAnnualTaxable - 600000) * 0.28;
  }
  
  return annualTax / 12;
};

export default function App() {
  const [grossSalary, setGrossSalary] = useState<number>(5000);
  const epfRate = 11; // Standard rate
  const [maritalStatus, setMaritalStatus] = useState<string>('single');
  const [children, setChildren] = useState<number>(0);
  const [bonus, setBonus] = useState<number>(0);
  const [includeEpf, setIncludeEpf] = useState<boolean>(true);
  const [includeSocso, setIncludeSocso] = useState<boolean>(true);
  const [includeEis, setIncludeEis] = useState<boolean>(true);

  const calculations = useMemo(() => {
    const epfEmployee = includeEpf ? (grossSalary * (epfRate / 100)) : 0;
    const epfEmployer = includeEpf ? (grossSalary * (grossSalary <= 5000 ? 0.13 : 0.12)) : 0;
    
    const socso = includeSocso ? calculateSOCSO(grossSalary) : { employee: 0, employer: 0 };
    const eis = includeEis ? calculateEIS(grossSalary) : { employee: 0, employer: 0 };
    
    const taxableIncome = grossSalary - epfEmployee;
    const pcb = calculatePCB(taxableIncome, maritalStatus, children);
    
    const totalDeductions = epfEmployee + socso.employee + eis.employee + pcb;
    const netSalary = grossSalary - totalDeductions + bonus;
    
    const totalEmployerContribution = epfEmployer + socso.employer + eis.employer;
    const totalEmployerCost = grossSalary + totalEmployerContribution + bonus;
    
    return {
      epfEmployee,
      epfEmployer,
      socso,
      eis,
      pcb,
      totalDeductions,
      netSalary,
      totalEmployerContribution,
      totalEmployerCost,
      deductionPercentage: (totalDeductions / grossSalary) * 100
    };
  }, [grossSalary, epfRate, maritalStatus, children, bonus]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-MY', {
      style: 'currency',
      currency: 'MYR',
    }).format(value);
  };

  const incomeGroup = useMemo(() => {
    const totalMonthlyIncome = grossSalary + bonus;
    if (totalMonthlyIncome <= 4850) return 'B40';
    if (totalMonthlyIncome <= 10970) return 'M40';
    return 'T20';
  }, [grossSalary, bonus]);

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1A1A1A] font-sans selection:bg-blue-100">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center">
            <img
              src="https://www.ajobthing.com/resources/blog/data/blog/images/2026/03/ChatGPT%20Image%20Mar%2030,%202026,%2005_03_47%20PM.jpg?v=1"
              alt="Logo"
              className="h-9 w-auto"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="flex items-center gap-6">
            <a 
              href="#" 
              className="hidden sm:flex items-center px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-all shadow-md shadow-blue-100"
            >
              Free Salary Templates
            </a>
            <div className="flex items-center gap-4">
              <button className="p-2 text-gray-400 hover:text-blue-600 transition-colors">
                <Share2 size={20} />
              </button>
              <button className="hidden sm:flex items-center gap-2 bg-gray-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-800 transition-all shadow-sm">
                <Download size={16} />
                Export PDF
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 md:py-12">
        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-6">
            <section className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-bold text-xl flex items-center gap-2">
                  <Wallet className="text-blue-600" size={20} />
                  Income Details
                </h2>
                <button 
                  onClick={() => {
                    setGrossSalary(5000);
                    setMaritalStatus('single');
                    setChildren(0);
                    setBonus(0);
                    setIncludeEpf(true);
                    setIncludeSocso(true);
                    setIncludeEis(true);
                  }}
                  className="text-xs text-gray-400 hover:text-blue-600 flex items-center gap-1 transition-colors"
                >
                  <RefreshCw size={12} />
                  Reset
                </button>
              </div>

                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-gray-600 mb-1">
                      Monthly Gross Salary (RM)
                    </label>
                    <p className="text-[10px] text-red-500 font-bold mb-2">*Required</p>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-medium">RM</span>
                      <input 
                        type="number" 
                        value={grossSalary}
                        onChange={(e) => setGrossSalary(Number(e.target.value))}
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 pl-12 pr-4 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all font-medium text-lg"
                        placeholder="e.g. 5000"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-600 mb-1">
                      Bonus / Allowance (RM)
                    </label>
                    <p className="text-[10px] text-gray-400 mb-2">(Optional)</p>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs">RM</span>
                      <input 
                        type="number" 
                        value={bonus || ''}
                        onChange={(e) => setBonus(Number(e.target.value))}
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 pl-9 pr-3 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all text-sm"
                        placeholder="0"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 flex items-center gap-3 cursor-pointer hover:border-blue-300 transition-all" onClick={() => setIncludeEpf(!includeEpf)}>
                      <input 
                        type="checkbox" 
                        checked={includeEpf}
                        onChange={() => setIncludeEpf(!includeEpf)}
                        className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-xs font-bold text-gray-700">EPF</span>
                    </div>
                    <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 flex items-center gap-3 cursor-pointer hover:border-blue-300 transition-all" onClick={() => setIncludeSocso(!includeSocso)}>
                      <input 
                        type="checkbox" 
                        checked={includeSocso}
                        onChange={() => setIncludeSocso(!includeSocso)}
                        className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-xs font-bold text-gray-700">SOCSO</span>
                    </div>
                    <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 flex items-center gap-3 cursor-pointer hover:border-blue-300 transition-all" onClick={() => setIncludeEis(!includeEis)}>
                      <input 
                        type="checkbox" 
                        checked={includeEis}
                        onChange={() => setIncludeEis(!includeEis)}
                        className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-xs font-bold text-gray-700">EIS</span>
                    </div>
                  </div>

                <div className="pt-4 border-t border-gray-100">
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Tax Relief Settings</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-600 mb-1">
                        Marital Status
                      </label>
                      <p className="text-[10px] text-gray-400 mb-2">(Optional)</p>
                      <select 
                        value={maritalStatus}
                        onChange={(e) => setMaritalStatus(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-4 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all text-sm appearance-none cursor-pointer"
                      >
                        <option value="single">Single</option>
                        <option value="married">Married (Spouse not working)</option>
                        <option value="married_working">Married (Spouse working)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-600 mb-1">
                        Number of Children
                      </label>
                      <p className="text-[10px] text-gray-400 mb-2">(Optional)</p>
                      <div className="flex items-center gap-3">
                        {[0, 1, 2, 3, 4].map((num) => (
                          <button
                            key={num}
                            onClick={() => setChildren(num)}
                            className={cn(
                              "w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold border transition-all",
                              children === num 
                                ? "bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-100" 
                                : "bg-white border-gray-200 text-gray-500 hover:border-blue-300"
                            )}
                          >
                            {num}{num === 4 && '+'}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <div className="bg-blue-50 rounded-2xl p-6 border border-blue-100">
              <div className="flex gap-3">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 shrink-0">
                  <Info size={18} />
                </div>
                <div>
                  <h4 className="font-bold text-blue-900 text-sm mb-1">Did you know?</h4>
                  <p className="text-blue-800/70 text-xs leading-relaxed">
                    The 2024 budget reduced income tax rates for the RM35,000 to RM100,000 taxable income range by 2%.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white rounded-3xl p-8 shadow-xl shadow-gray-200/50 border border-gray-100 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50 rounded-full -mr-32 -mt-32 opacity-50" />
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="font-bold text-gray-400 uppercase tracking-widest text-xs">Monthly Net Salary</h2>
                  <div className="bg-green-100 text-green-700 text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-tighter">
                    Estimated
                  </div>
                </div>

                <div className="mb-10">
                  <motion.div 
                    key={calculations.netSalary}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-5xl md:text-6xl font-black tracking-tighter text-gray-900"
                  >
                    {formatCurrency(calculations.netSalary)}
                  </motion.div>
                  <p className="text-gray-400 text-sm mt-2 font-medium">Take-home pay after all statutory deductions</p>
                </div>

                <div className="mb-10 p-5 bg-blue-50/50 border border-blue-100/50 rounded-3xl">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest">Your Income Group</h3>
                    <motion.span 
                      key={incomeGroup}
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className={cn(
                        "px-3 py-1 rounded-full text-xs font-black tracking-tight",
                        incomeGroup === 'B40' ? "bg-blue-100 text-blue-700" :
                        incomeGroup === 'M40' ? "bg-indigo-100 text-indigo-700" :
                        "bg-purple-100 text-purple-700"
                      )}
                    >
                      {incomeGroup}
                    </motion.span>
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    With your total monthly income, you’re in the <span className="font-bold text-gray-900">{incomeGroup}</span> income group in Malaysia.
                  </p>
                  <p className="text-[10px] text-gray-400 mt-3 italic leading-tight">
                    * This is just an estimate based on individual salary. Actual group depends on total household income.
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
                  <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
                    <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Gross Salary</p>
                    <p className="font-bold text-gray-900">{formatCurrency(grossSalary)}</p>
                  </div>
                  <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
                    <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Total Deductions</p>
                    <p className="font-bold text-red-500">-{formatCurrency(calculations.totalDeductions)}</p>
                  </div>
                  <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
                    <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Employer Cost</p>
                    <p className="font-bold text-blue-600">{formatCurrency(calculations.totalEmployerCost)}</p>
                  </div>
                  <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
                    <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Tax Rate</p>
                    <p className="font-bold text-gray-900">{calculations.deductionPercentage.toFixed(1)}%</p>
                  </div>
                </div>

                <div className="space-y-8">
                  <div className="space-y-4">
                    <h3 className="font-bold text-sm flex items-center gap-2 mb-4">
                      <TrendingDown className="text-red-500" size={18} />
                      Employee Deductions
                    </h3>
                    <div className="space-y-3">
                      <DeductionRow label="EPF (Employee)" value={calculations.epfEmployee} percentage={epfRate} color="bg-blue-500" total={grossSalary} />
                      <DeductionRow label="SOCSO" value={calculations.socso.employee} color="bg-orange-500" total={grossSalary} />
                      <DeductionRow label="EIS" value={calculations.eis.employee} color="bg-purple-500" total={grossSalary} />
                      <DeductionRow label="PCB (Income Tax)" value={calculations.pcb} color="bg-red-500" total={grossSalary} />
                    </div>
                  </div>

                  <div className="space-y-4 pt-4 border-t border-gray-100">
                    <h3 className="font-bold text-sm flex items-center gap-2 mb-4">
                      <Calculator className="text-blue-500" size={18} />
                      Employer Contributions
                    </h3>
                    <div className="space-y-3">
                      <DeductionRow label="EPF (Employer)" value={calculations.epfEmployer} percentage={grossSalary <= 5000 ? 13 : 12} color="bg-blue-400" total={grossSalary} />
                      <DeductionRow label="SOCSO" value={calculations.socso.employer} color="bg-orange-400" total={grossSalary} />
                      <DeductionRow label="EIS" value={calculations.eis.employer} color="bg-purple-400" total={grossSalary} />
                    </div>
                    <div className="mt-4 p-3 bg-gray-50 rounded-xl border border-gray-100 flex justify-between items-center">
                      <span className="text-xs font-bold text-gray-500 uppercase">Total Employer Cost</span>
                      <span className="text-sm font-black text-gray-900">{formatCurrency(calculations.totalEmployerCost)}</span>
                    </div>
                  </div>
                  
                  <p className="text-[10px] text-gray-400 text-center italic">Estimated values for reference</p>
                </div>
              </div>
            </div>

            <div className="bg-gray-900 rounded-3xl p-8 text-white relative overflow-hidden">
              <div className="absolute bottom-0 right-0 opacity-10">
                <PieChart size={200} />
              </div>
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-bold text-lg">Annual Projection</h3>
                  <div className="bg-white/10 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest">
                    12 Months
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  <div>
                    <p className="text-gray-400 text-xs uppercase font-bold mb-1">Annual Net Income</p>
                    <p className="text-3xl font-black tracking-tight">{formatCurrency(calculations.netSalary * 12)}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs uppercase font-bold mb-1">Total Annual Tax</p>
                    <p className="text-3xl font-black tracking-tight text-red-400">{formatCurrency(calculations.pcb * 12)}</p>
                  </div>
                </div>
                <div className="mt-8 pt-6 border-t border-white/10 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex -space-x-2">
                      {[1, 2, 3].map(i => (
                        <div key={i} className="w-8 h-8 rounded-full border-2 border-gray-900 bg-gray-700 flex items-center justify-center text-[10px] font-bold">
                          {i === 1 ? 'KWSP' : i === 2 ? 'PER' : 'LHDN'}
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-gray-400">Statutory contributions included</p>
                  </div>
                  <button className="text-xs font-bold flex items-center gap-1 hover:text-blue-400 transition-colors">
                    View Full Table
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Deadline Submission Section */}
        <section className="mt-12 bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
          <h3 className="font-bold text-lg text-gray-900 mb-4">Deadline Submission for Employers</h3>
          <p className="text-sm text-gray-600 leading-relaxed mb-4">
            EPF (KWSP), SOCSO (PERKESO), and EIS contributions must be submitted on or before the 15th of the following month.
          </p>
          <ul className="list-disc list-inside space-y-2 text-sm text-gray-500">
            <li>Late payments may result in penalties</li>
            <li>Deadlines are subject to changes by the respective authorities</li>
          </ul>
        </section>

        {/* Official Government Salary Calculators Section */}
        <section className="mt-8 bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
          <h3 className="font-bold text-lg text-gray-900 mb-4">Official Government Salary Calculators</h3>
          <p className="text-sm text-gray-500 mb-6">For official verification and precise statutory calculations, visit these government portals:</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <a 
              href="https://www.kwsp.gov.my/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center justify-center px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-sm font-bold text-gray-700 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-600 transition-all"
            >
              EPF Official Website
            </a>
            <a 
              href="https://www.perkeso.gov.my/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center justify-center px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-sm font-bold text-gray-700 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-600 transition-all"
            >
              SOCSO Official Website
            </a>
            <a 
              href="https://calc.hasil.gov.my/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center justify-center px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-sm font-bold text-gray-700 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-600 transition-all"
            >
              LHDN PCB Calculator
            </a>
          </div>
        </section>
      </main>

      <footer className="max-w-7xl mx-auto px-4 py-12 border-t border-gray-200 mt-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-12">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Calculator size={24} className="text-blue-600" />
              <span className="font-bold text-xl tracking-tight">GajiMY</span>
            </div>
            <p className="text-sm text-gray-500 max-w-sm leading-relaxed">
              Accurate Malaysia salary calculator. Instantly calculate take-home pay after <br /> EPF, SOCSO, EIS & PCB.
            </p>
          </div>
          
          <div className="md:pl-12">
            <h4 className="font-bold text-base text-gray-900 mb-4 uppercase tracking-wider">Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <a href="#" className="text-sm text-gray-500 hover:text-blue-600 transition-colors">Free Salary Templates</a>
              </li>
              <li>
                <a href="#" className="text-sm text-gray-500 hover:text-blue-600 transition-colors">Blog</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs text-gray-400">
            &copy; 2026 GajiMY. Data is estimated for reference only.
          </p>
          <p className="text-[10px] text-gray-300 max-w-md text-center md:text-right">
            Disclaimer: This calculator provides estimates based on 2024 statutory rates. 
            Actual deductions may vary based on specific employer policies and LHDN rulings.
          </p>
        </div>
      </footer>
    </div>
  );
}

function DeductionRow({ label, value, percentage, color, total }: { 
  label: string, 
  value: number, 
  percentage?: number, 
  color: string,
  total: number
}) {
  const rowPercentage = (value / total) * 100;
  return (
    <div className="group">
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-2">
          <div className={cn("w-1.5 h-1.5 rounded-full", color)} />
          <span className="text-sm font-semibold text-gray-700">{label}</span>
          {percentage && <span className="text-[10px] font-bold text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">{percentage}%</span>}
        </div>
        <span className="text-sm font-bold text-gray-900">
          {new Intl.NumberFormat('en-MY', { style: 'currency', currency: 'MYR' }).format(value)}
        </span>
      </div>
      <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(rowPercentage * 5, 100)}%` }}
          className={cn("h-full rounded-full", color)}
        />
      </div>
    </div>
  );
}

