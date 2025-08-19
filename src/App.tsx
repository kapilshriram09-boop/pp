import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { HashRouter, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { CaseProvider, useCases } from './context/CaseContext';
import { Case, CaseType, Division, DecisionOutcome } from './types';
import { CASE_TYPES, DIVISIONS, DECISION_OUTCOMES, DRAFT_REPLY_OPTIONS } from './constants';
import { HomeIcon, PlusCircleIcon, ListBulletIcon, DocumentMinusIcon, BuildingOfficeIcon, ExclamationTriangleIcon, CheckCircleIcon, ChevronDownIcon, BellIcon, ArrowDownTrayIcon, SparklesIcon, PaperAirplaneIcon } from './components/Icons';

// Reusable UI Components
interface PageWrapperProps {
    title: string;
    children: React.ReactNode;
    flexLayout?: boolean;
}
const PageWrapper: React.FC<PageWrapperProps> = ({ title, children, flexLayout = false }) => (
    <div className={`p-4 sm:p-6 lg:p-8 ${flexLayout ? 'flex flex-col h-[calc(100vh-4rem)]' : ''}`}>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 mb-6 shrink-0">{title}</h1>
        <div className={`bg-white p-4 sm:p-6 rounded-xl shadow-md ${flexLayout ? 'flex-1 overflow-hidden' : ''}`}>
            {children}
        </div>
    </div>
);

interface ButtonProps {
    children: React.ReactNode;
    onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
    className?: string;
    type?: 'button' | 'submit';
    disabled?: boolean;
}
const Button: React.FC<ButtonProps> = ({ children, onClick, className = '', type = 'button', disabled = false }) => (
    <button
        type={type}
        onClick={onClick}
        disabled={disabled}
        className={`px-4 py-2 rounded-lg font-semibold text-white transition-colors duration-200 ${className} bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-slate-400 disabled:cursor-not-allowed`}
    >
        {children}
    </button>
);

const Input = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <input {...props} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
);

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    children: React.ReactNode;
}
const Select = (props: SelectProps) => (
    <select {...props} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
        {props.children}
    </select>
);

// Modal Component
interface EditCaseModalProps {
    caseToEdit: Case;
    onClose: () => void;
    onSave: (updates: Partial<Omit<Case, 'id'>>) => void;
}
const EditCaseModal: React.FC<EditCaseModalProps> = ({ caseToEdit, onClose, onSave }) => {
    const [formData, setFormData] = useState({
        caseType: caseToEdit.caseType,
        typeOfCase: caseToEdit.typeOfCase,
        caseNumber: caseToEdit.caseNumber,
        division: caseToEdit.division,
        applicantName: caseToEdit.applicantName,
        draftReplyReceived: caseToEdit.draftReplyReceived,
        nextHearingDate: caseToEdit.nextHearingDate,
        dateOfDecision: caseToEdit.dateOfDecision || '',
        decisionOutcome: caseToEdit.decisionOutcome || '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSave = () => {
        if (!formData.typeOfCase || !formData.caseNumber || !formData.applicantName || !formData.nextHearingDate) {
            alert("Please fill all required fields (except decision fields).");
            return;
        }

        if ((formData.dateOfDecision && !formData.decisionOutcome) || (!formData.dateOfDecision && formData.decisionOutcome)) {
            alert('To record a decision, please provide both a date and an outcome.');
            return;
        }

        const updatesToSave: Partial<Omit<Case, 'id'>> = {
            ...formData,
            dateOfDecision: formData.dateOfDecision || undefined,
            decisionOutcome: (formData.decisionOutcome as DecisionOutcome) || undefined,
        };

        onSave(updatesToSave);
    };

    const handleKeyPress = useCallback((event: KeyboardEvent) => {
        if (event.key === 'Escape') {
            onClose();
        }
    }, [onClose]);

    useEffect(() => {
        document.addEventListener('keydown', handleKeyPress);
        return () => {
            document.removeEventListener('keydown', handleKeyPress);
        };
    }, [handleKeyPress]);

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
            <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-2xl">
                <h2 className="text-xl font-bold mb-4">Edit Case: {caseToEdit.caseNumber}</h2>
                <div className="max-h-[75vh] overflow-y-auto pr-4 -mr-4">
                    <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label htmlFor="caseType" className="block text-sm font-medium text-slate-700 mb-1">Case Type</label>
                                <Select name="caseType" id="caseType" value={formData.caseType} onChange={handleChange}>
                                    {CASE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                                </Select>
                            </div>
                            <div>
                                <label htmlFor="typeOfCase" className="block text-sm font-medium text-slate-700 mb-1">Type of Case</label>
                                <Input type="text" name="typeOfCase" id="typeOfCase" value={formData.typeOfCase} onChange={handleChange} required />
                            </div>
                            <div>
                                <label htmlFor="caseNumber" className="block text-sm font-medium text-slate-700 mb-1">Case Number</label>
                                <Input type="text" name="caseNumber" id="caseNumber" value={formData.caseNumber} onChange={handleChange} required />
                            </div>
                            <div>
                                <label htmlFor="division" className="block text-sm font-medium text-slate-700 mb-1">Name of Division</label>
                                <Select name="division" id="division" value={formData.division} onChange={handleChange}>
                                    {DIVISIONS.map(d => <option key={d} value={d}>{d}</option>)}
                                </Select>
                            </div>
                            <div className="md:col-span-2">
                                <label htmlFor="applicantName" className="block text-sm font-medium text-slate-700 mb-1">Name of Applicant</label>
                                <Input type="text" name="applicantName" id="applicantName" value={formData.applicantName} onChange={handleChange} required />
                            </div>
                            <div>
                                <label htmlFor="draftReplyReceived" className="block text-sm font-medium text-slate-700 mb-1">Draft Reply Received</label>
                                <Select name="draftReplyReceived" id="draftReplyReceived" value={formData.draftReplyReceived} onChange={handleChange}>
                                    {DRAFT_REPLY_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                                </Select>
                            </div>
                            <div>
                                <label htmlFor="nextHearingDate" className="block text-sm font-medium text-slate-700 mb-1">Next Date of Hearing</label>
                                <Input type="date" name="nextHearingDate" id="nextHearingDate" value={formData.nextHearingDate} onChange={handleChange} required />
                            </div>
                        </div>

                        <hr className="my-6 border-slate-200" />

                        <h3 className="text-lg font-semibold text-slate-800">Record Decision (Optional)</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Date of Decision</label>
                                <Input type="date" name="dateOfDecision" value={formData.dateOfDecision} onChange={handleChange} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Decision Outcome</label>
                                <Select name="decisionOutcome" value={formData.decisionOutcome} onChange={handleChange}>
                                    <option value="">Select outcome...</option>
                                    {DECISION_OUTCOMES.map(o => <option key={o} value={o}>{o}</option>)}
                                </Select>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="mt-6 flex justify-end space-x-3">
                    <Button onClick={onClose} className="bg-slate-500 hover:bg-slate-600">Cancel</Button>
                    <Button onClick={handleSave}>Save Changes</Button>
                </div>
            </div>
        </div>
    );
};

// Case Card Component
interface CaseCardProps {
    caseItem: Case;
    onEdit: (c: Case) => void;
}
const CaseCard: React.FC<CaseCardProps> = ({ caseItem, onEdit }) => (
    <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 hover:shadow-md transition-shadow">
        <div className="flex justify-between items-start">
            <div>
                <p className="font-bold text-lg text-blue-700">{caseItem.applicantName}</p>
                <p className="text-sm text-slate-600">{caseItem.caseNumber} ({caseItem.typeOfCase})</p>
            </div>
            {!caseItem.decisionOutcome && (
                <button onClick={() => onEdit(caseItem)} className="text-sm font-semibold text-blue-600 hover:text-blue-800">
                    Edit
                </button>
            )}
        </div>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-sm">
            <p><span className="font-semibold">Division:</span> {caseItem.division}</p>
            <p><span className="font-semibold">Next Hearing:</span> {new Date(caseItem.nextHearingDate).toLocaleDateString()}</p>
            <p><span className="font-semibold">Draft Reply:</span> <span className={caseItem.draftReplyReceived === 'Yes' ? 'text-green-600' : 'text-red-600'}>{caseItem.draftReplyReceived}</span></p>
            {caseItem.decisionOutcome && (
                <>
                    <p><span className="font-semibold">Decision Date:</span> {caseItem.dateOfDecision ? new Date(caseItem.dateOfDecision).toLocaleDateString() : 'N/A'}</p>
                    <p className="col-span-full"><span className="font-semibold">Outcome:</span> {caseItem.decisionOutcome}</p>
                </>
            )}
        </div>
    </div>
);


// Page Components
function Header() {
    const location = useLocation();
    return (
        <header className="bg-white shadow-sm sticky top-0 z-40 shrink-0">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    <Link to="/" className="flex items-center space-x-2">
                        <BuildingOfficeIcon className="h-8 w-8 text-blue-600"/>
                        <span className="text-xl font-bold text-slate-800">CaseFlow</span>
                    </Link>
                    {location.pathname !== '/' && (
                        <Link to="/" className="flex items-center space-x-2 text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors">
                            <HomeIcon className="h-5 w-5"/>
                            <span>Dashboard</span>
                        </Link>
                    )}
                </div>
            </div>
        </header>
    );
}

function NotificationsPanel() {
    const { cases } = useCases();
    const upcomingHearings = useMemo(() => {
        const today = new Date();
        today.setHours(0,0,0,0);
        const fifteenDaysFromNow = new Date();
        fifteenDaysFromNow.setDate(today.getDate() + 15);

        return cases.filter(c => {
            if (c.decisionOutcome) return false; // ignore decided cases
            const hearingDate = new Date(c.nextHearingDate);
            return hearingDate >= today && hearingDate <= fifteenDaysFromNow;
        }).sort((a,b) => new Date(a.nextHearingDate).getTime() - new Date(b.nextHearingDate).getTime());
    }, [cases]);

    if(upcomingHearings.length === 0) return null;

    return (
        <div className="mt-8 bg-amber-50 border-l-4 border-amber-400 p-4 rounded-r-lg">
            <div className="flex items-center">
                <BellIcon className="h-6 w-6 text-amber-500 mr-3"/>
                <h2 className="text-lg font-semibold text-amber-800">Upcoming Hearings (Next 15 Days)</h2>
            </div>
            <ul className="mt-3 list-disc list-inside space-y-1 text-amber-700">
                {upcomingHearings.map(c => (
                     <li key={c.id}>
                        <span className="font-semibold">{c.applicantName} ({c.caseNumber})</span> - {new Date(c.nextHearingDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </li>
                ))}
            </ul>
        </div>
    )
}

function HomePage() {
    const menuItems = [
        { title: 'New Case Entry', icon: <PlusCircleIcon className="h-8 w-8" />, path: '/new-case' },
        { title: 'AI Case Assistant', icon: <SparklesIcon className="h-8 w-8" />, path: '/ai-chat' },
        { title: 'List of Cases', icon: <ListBulletIcon className="h-8 w-8" />, path: '/list-cases' },
        { title: 'Draft Reply Not Received', icon: <DocumentMinusIcon className="h-8 w-8" />, path: '/draft-reply-not-received' },
        { title: 'Division Wise Pending Cases', icon: <BuildingOfficeIcon className="h-8 w-8" />, path: '/division-summary' },
        { title: 'Pending for Implementation', icon: <ExclamationTriangleIcon className="h-8 w-8" />, path: '/pending-implementation' },
        { title: 'Disposed Cases', icon: <CheckCircleIcon className="h-8 w-8" />, path: '/disposed-cases' },
    ];

    return (
        <div className="p-4 sm:p-6 lg:p-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {menuItems.map(item => (
                    <Link key={item.path} to={item.path} className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col items-center justify-center text-center space-y-3 group">
                        <div className="text-blue-600 group-hover:text-blue-700 transition-colors">{item.icon}</div>
                        <h2 className="text-lg font-semibold text-slate-800 group-hover:text-blue-700 transition-colors">{item.title}</h2>
                    </Link>
                ))}
            </div>
            <NotificationsPanel />
        </div>
    );
}

function NewCasePage() {
    const navigate = useNavigate();
    const { addCase } = useCases();
    const [formData, setFormData] = useState({
        caseType: CASE_TYPES[0],
        typeOfCase: '',
        caseNumber: '',
        division: DIVISIONS[0],
        applicantName: '',
        draftReplyReceived: DRAFT_REPLY_OPTIONS[0],
        nextHearingDate: new Date().toISOString().split('T')[0],
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if(!formData.typeOfCase || !formData.caseNumber || !formData.applicantName){
            alert("Please fill all required fields.");
            return;
        }
        addCase(formData as Omit<Case, 'id'>);
        alert("Case added successfully!");
        navigate('/');
    };

    return (
        <PageWrapper title="New Case Entry">
            <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label htmlFor="caseType" className="block text-sm font-medium text-slate-700 mb-1">Case Type</label>
                        <Select name="caseType" id="caseType" value={formData.caseType} onChange={handleChange}>
                            {CASE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                        </Select>
                    </div>
                    <div>
                        <label htmlFor="typeOfCase" className="block text-sm font-medium text-slate-700 mb-1">Type of Case</label>
                        <Input type="text" name="typeOfCase" id="typeOfCase" value={formData.typeOfCase} onChange={handleChange} required />
                    </div>
                    <div>
                        <label htmlFor="caseNumber" className="block text-sm font-medium text-slate-700 mb-1">Case Number</label>
                        <Input type="text" name="caseNumber" id="caseNumber" value={formData.caseNumber} onChange={handleChange} required />
                    </div>
                     <div>
                        <label htmlFor="division" className="block text-sm font-medium text-slate-700 mb-1">Name of Division</label>
                        <Select name="division" id="division" value={formData.division} onChange={handleChange}>
                            {DIVISIONS.map(d => <option key={d} value={d}>{d}</option>)}
                        </Select>
                    </div>
                    <div className="md:col-span-2">
                        <label htmlFor="applicantName" className="block text-sm font-medium text-slate-700 mb-1">Name of Applicant</label>
                        <Input type="text" name="applicantName" id="applicantName" value={formData.applicantName} onChange={handleChange} required />
                    </div>
                    <div>
                        <label htmlFor="draftReplyReceived" className="block text-sm font-medium text-slate-700 mb-1">Draft Reply Received</label>
                        <Select name="draftReplyReceived" id="draftReplyReceived" value={formData.draftReplyReceived} onChange={handleChange}>
                            {DRAFT_REPLY_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                        </Select>
                    </div>
                    <div>
                        <label htmlFor="nextHearingDate" className="block text-sm font-medium text-slate-700 mb-1">Next Date of Hearing</label>
                        <Input type="date" name="nextHearingDate" id="nextHearingDate" value={formData.nextHearingDate} onChange={handleChange} required />
                    </div>
                </div>
                <div className="pt-4 flex justify-end">
                    <Button type="submit">Save Case</Button>
                </div>
            </form>
        </PageWrapper>
    );
}

function CaseListPage({ mode, title }: { mode: 'all' | 'draftReplyPending' | 'implementationPending' | 'disposed', title: string }) {
    const { cases, updateCase } = useCases();
    const location = useLocation();

    const queryParams = useMemo(() => new URLSearchParams(location.search), [location.search]);
    const divisionFilterFromQuery = queryParams.get('division') as Division | null;
    const caseTypeFilterFromQuery = queryParams.get('caseType') as CaseType | null;

    const [selectedCaseType, setSelectedCaseType] = useState<CaseType | ''>(caseTypeFilterFromQuery || '');
    const [searchTerm, setSearchTerm] = useState('');
    const [sortBy, setSortBy] = useState<'nextHearingDate' | 'division'>('nextHearingDate');
    const [editingCase, setEditingCase] = useState<Case | null>(null);

    const requiresCaseTypeSelection = (mode === 'all' || mode === 'disposed') && !divisionFilterFromQuery;

    const filteredCases = useMemo(() => {
        let filtered = cases;

        // 1. Filter by mode
        switch (mode) {
            case 'all':
                filtered = filtered.filter(c => !c.decisionOutcome);
                break;
            case 'draftReplyPending':
                filtered = filtered.filter(c => c.draftReplyReceived === 'No' && !c.decisionOutcome);
                break;
            case 'implementationPending':
                filtered = filtered.filter(c => c.decisionOutcome === DecisionOutcome.AGAINST);
                break;
            case 'disposed':
                filtered = filtered.filter(c => !!c.decisionOutcome);
                break;
        }

        // 2. Filter by division from query param
        if (divisionFilterFromQuery) {
            filtered = filtered.filter(c => c.division === divisionFilterFromQuery);
        }

        // 3. Filter by selected case type
        if (selectedCaseType) {
            filtered = filtered.filter(c => c.caseType === selectedCaseType);
        }

        // 4. Filter by search term
        if (searchTerm) {
            const lowerSearchTerm = searchTerm.toLowerCase();
            filtered = filtered.filter(c =>
                c.applicantName.toLowerCase().includes(lowerSearchTerm) ||
                c.caseNumber.toLowerCase().includes(lowerSearchTerm)
            );
        }

        // 5. Sort
        filtered.sort((a, b) => {
            if (sortBy === 'nextHearingDate') {
                return new Date(a.nextHearingDate).getTime() - new Date(b.nextHearingDate).getTime();
            }
            if (sortBy === 'division') {
                return a.division.localeCompare(b.division);
            }
            return 0;
        });

        return filtered;
    }, [cases, mode, selectedCaseType, searchTerm, sortBy, divisionFilterFromQuery]);

    const handleSaveEdit = (updates: Partial<Case>) => {
        if (editingCase) {
            updateCase(editingCase.id, updates);
            setEditingCase(null);
        }
    };

    const handleExport = () => {
        if (filteredCases.length === 0) {
            alert("No cases to export.");
            return;
        }

        const filename = `case-export-${new Date().toISOString().split('T')[0]}.csv`;
        const headers = ['Case Number', 'Applicant Name', 'Case Type', 'Type of Case', 'Division', 'Draft Reply Received', 'Next Hearing Date', 'Decision Date', 'Decision Outcome'];

        const escapeCsvCell = (cell: string | undefined | null) => {
            if (cell === undefined || cell === null) return '""';
            const strCell = String(cell);
            if (strCell.includes(',') || strCell.includes('"') || strCell.includes('\n')) {
                return `"${strCell.replace(/"/g, '""')}"`;
            }
            return `"${strCell}"`;
        };

        const csvContent = [
            headers.join(','),
            ...filteredCases.map(c => [
                escapeCsvCell(c.caseNumber),
                escapeCsvCell(c.applicantName),
                escapeCsvCell(c.caseType),
                escapeCsvCell(c.typeOfCase),
                escapeCsvCell(c.division),
                escapeCsvCell(c.draftReplyReceived),
                escapeCsvCell(c.nextHearingDate),
                escapeCsvCell(c.dateOfDecision),
                escapeCsvCell(c.decisionOutcome),
            ].join(','))
        ].join('\n');

        const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const pageTitle = divisionFilterFromQuery ? `Pending Cases for ${divisionFilterFromQuery} Division` : title;

    return (
        <PageWrapper title={pageTitle}>
            {editingCase && <EditCaseModal caseToEdit={editingCase} onClose={() => setEditingCase(null)} onSave={handleSaveEdit} />}
            <div className="space-y-4">
                {/* Filters Bar */}
                <div className="p-4 bg-slate-50 rounded-lg space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {(requiresCaseTypeSelection || caseTypeFilterFromQuery) && (
                             <div>
                                <label htmlFor="caseTypeFilter" className="block text-sm font-medium text-slate-700 mb-1">Case Type</label>
                                <Select id="caseTypeFilter" value={selectedCaseType} onChange={e => setSelectedCaseType(e.target.value as CaseType)} disabled={!!caseTypeFilterFromQuery}>
                                    <option value="">Select a Case Type</option>
                                    {CASE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                                </Select>
                            </div>
                        )}
                        <div className={!requiresCaseTypeSelection && !caseTypeFilterFromQuery ? 'md:col-span-2' : ''}>
                            <label htmlFor="search" className="block text-sm font-medium text-slate-700 mb-1">Search by Applicant/Case No.</label>
                            <Input id="search" type="text" placeholder="Search..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                        </div>
                         <div>
                            <label htmlFor="sortBy" className="block text-sm font-medium text-slate-700 mb-1">Sort By</label>
                            <Select id="sortBy" value={sortBy} onChange={e => setSortBy(e.target.value as 'nextHearingDate' | 'division')}>
                                <option value="nextHearingDate">Hearing Date</option>
                                <option value="division">Division</option>
                            </Select>
                        </div>
                    </div>
                     <div className="flex justify-end">
                        <Button onClick={handleExport} disabled={filteredCases.length === 0} className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 focus:ring-green-500">
                            <ArrowDownTrayIcon className="h-5 w-5" />
                            <span>Export to Excel</span>
                        </Button>
                    </div>
                </div>

                {/* Case List */}
                {(!requiresCaseTypeSelection || selectedCaseType) ? (
                    filteredCases.length > 0 ? (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            {filteredCases.map(c => <CaseCard key={c.id} caseItem={c} onEdit={setEditingCase} />)}
                        </div>
                    ) : (
                        <div className="text-center py-10 text-slate-500">
                            <p>No cases found matching your criteria.</p>
                        </div>
                    )
                ) : (
                    <div className="text-center py-10 text-slate-500">
                        <p>Please select a Case Type to view cases.</p>
                    </div>
                )}
            </div>
        </PageWrapper>
    );
}

function DivisionSummaryPage() {
    const { cases } = useCases();
    const [selectedCaseType, setSelectedCaseType] = useState<CaseType | ''>('');

    const summary = useMemo(() => {
        if (!selectedCaseType) return null;

        const pendingCases = cases.filter(c => c.caseType === selectedCaseType && !c.decisionOutcome);

        const counts = pendingCases.reduce((acc, current) => {
            acc[current.division] = (acc[current.division] || 0) + 1;
            return acc;
        }, {} as Record<Division, number>);

        return DIVISIONS.map(division => ({
            division,
            count: counts[division] || 0
        }));

    }, [cases, selectedCaseType]);

    return (
        <PageWrapper title="Division Wise Pending Cases Summary">
            <div className="mb-6 max-w-sm">
                <label htmlFor="caseTypeFilter" className="block text-sm font-medium text-slate-700 mb-1">Case Type</label>
                <Select id="caseTypeFilter" value={selectedCaseType} onChange={e => setSelectedCaseType(e.target.value as CaseType)}>
                    <option value="">Select a Case Type to see summary</option>
                    {CASE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </Select>
            </div>

            {summary ? (
                 <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                    {summary.map(item => (
                        <Link
                            key={item.division}
                            to={`/list-cases?division=${encodeURIComponent(item.division)}&caseType=${encodeURIComponent(selectedCaseType as string)}`}
                            className="bg-blue-50 border border-blue-200 text-center p-4 rounded-lg hover:shadow-lg hover:border-blue-400 transition-all"
                            aria-label={`View ${item.count} pending cases for ${item.division}`}
                        >
                            <p className="text-3xl font-bold text-blue-700">{item.count}</p>
                            <p className="text-sm font-medium text-slate-600 mt-1">{item.division}</p>
                        </Link>
                    ))}
                 </div>
            ) : (
                <div className="text-center py-10 text-slate-500">
                    <p>Please select a Case Type to view the summary.</p>
                </div>
            )}
        </PageWrapper>
    );
}

function AIChatPage() {
    const { cases } = useCases();
    const [messages, setMessages] = useState<{ role: 'user' | 'model'; text: string }[]>([
        { role: 'model', text: 'Hello! I am your AI Case Assistant. Ask me anything about your case data.' }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const chatEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMessage = { role: 'user' as const, text: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

        if (!apiKey) {
            const errorMessage = "AI Assistant is not configured. The VITE_GEMINI_API_KEY is missing from your environment. Please contact your administrator to set it up.";
            setMessages(prev => [...prev, { role: 'model', text: errorMessage }]);
            setIsLoading(false);
            return;
        }

        try {
            const { GoogleGenerativeAI } = await import('@google/generative-ai');
            const genAI = new GoogleGenerativeAI(apiKey);

            const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash"});

            const casesJson = JSON.stringify(cases, null, 2);
            const prompt = `You are an expert legal case data analyst for a law firm. Your task is to answer questions based *only* on the JSON data provided below. Do not use any external knowledge or make up information. If the user asks for data you don't have, clearly state that the information is not available in the provided data. Be concise and accurate. Today's date is ${new Date().toDateString()}.

Here is the entire list of cases in JSON format:
${casesJson}

---

Now, please answer the following question: "${input}"`;

            const result = await model.generateContent(prompt);
            const response = await result.response;
            const text = response.text();

            const aiMessage = { role: 'model' as const, text: text };
            setMessages(prev => [...prev, aiMessage]);

        } catch (err) {
            console.error("AI Error:", err);
            const errorMessage = "Sorry, I encountered an error. This might be due to an invalid API key or a network issue. Please check the console for details and try again.";
            setMessages(prev => [...prev, {role: 'model', text: errorMessage}]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <PageWrapper title="AI Case Assistant" flexLayout={true}>
            <div className="flex flex-col h-full">
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {messages.map((msg, index) => (
                        <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-lg lg:max-w-2xl px-4 py-2 rounded-xl whitespace-pre-wrap ${msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-800'}`}>
                                {msg.text}
                            </div>
                        </div>
                    ))}
                    {isLoading && (
                        <div className="flex justify-start">
                            <div className="bg-slate-200 text-slate-800 px-4 py-2 rounded-xl flex items-center space-x-2">
                                <div className="w-2 h-2 bg-slate-500 rounded-full animate-pulse delay-75"></div>
                                <div className="w-2 h-2 bg-slate-500 rounded-full animate-pulse delay-150"></div>
                                <div className="w-2 h-2 bg-slate-500 rounded-full animate-pulse delay-300"></div>
                            </div>
                        </div>
                    )}
                    <div ref={chatEndRef} />
                </div>
                <div className="p-4 border-t border-slate-200 shrink-0">
                    <form onSubmit={handleSendMessage} className="flex items-center space-x-3">
                        <Input
                            type="text"
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            placeholder="Ask about your cases..."
                            disabled={isLoading}
                            aria-label="Chat input"
                        />
                        <Button type="submit" disabled={isLoading || !input.trim()} className="!p-2.5" aria-label="Send message">
                           <PaperAirplaneIcon className="h-5 w-5"/>
                        </Button>
                    </form>
                </div>
            </div>
        </PageWrapper>
    );
}


function App() {
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
    }
  }, []);

  return (
    <CaseProvider>
      <HashRouter>
        <div className="min-h-screen bg-slate-50 flex flex-col">
          <Header />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/new-case" element={<NewCasePage />} />
              <Route path="/list-cases" element={<CaseListPage mode="all" title="List of Pending Cases" />} />
              <Route path="/draft-reply-not-received" element={<CaseListPage mode="draftReplyPending" title="Cases with Draft Reply Not Received" />} />
              <Route path="/pending-implementation" element={<CaseListPage mode="implementationPending" title="Cases Pending for Implementation" />} />
              <Route path="/disposed-cases" element={<CaseListPage mode="disposed" title="Disposed Cases" />} />
              <Route path="/division-summary" element={<DivisionSummaryPage />} />
              <Route path="/ai-chat" element={<AIChatPage />} />
            </Routes>
          </main>
        </div>
      </HashRouter>
    </CaseProvider>
  );
}

export default App;
