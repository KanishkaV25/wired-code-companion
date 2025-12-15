import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    ChevronRight,
    Lightbulb,
    BarChart3,
    Settings,
    Code,
    CheckCircle,
    Timer,
    Brain,
    Zap
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from './ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { HintService, ProblemMetadata } from '@/services/HintService'
import { ProblemDetectionService, ProblemInfo } from '@/services/ProblemDetectionService'
import { ProgressService, UserStats } from '@/services/ProgressService'
import { useChromeStorage } from '@/hooks/useChromeStorage'

interface FloatingSidebarProps {
    isVisible: boolean
    onToggle: () => void
}

const FloatingSidebar: React.FC<FloatingSidebarProps> = ({ isVisible, onToggle }) => {
    const [activeTab, setActiveTab] = useState<'hints' | 'progress' | 'review' | 'settings'>('hints')
    const [problemInfo, setProblemInfo] = useState<ProblemInfo | null>(null)
    const [hints, setHints] = useState<string[]>([])
    const [currentHintIndex, setCurrentHintIndex] = useState(0)
    const [isLoadingHints, setIsLoadingHints] = useState(false)
    const [userStats, setUserStats] = useState<UserStats | null>(null)
    const [sessionTimer, setSessionTimer] = useState<number | null>(null)
    const [sessionStartTime, setSessionStartTime] = useState<number | null>(null)
    const [codeReview, setCodeReview] = useState<string>('')
    const [reviewResult, setReviewResult] = useState<any>(null)
    const [isReviewing, setIsReviewing] = useState(false)

    const { getKeyModel, selectModel } = useChromeStorage()
    const [apiKey, setApiKey] = useState<string>('')
    const [model, setModel] = useState<string>('')

    // Initialize component
    useEffect(() => {
        initializeComponent()
        loadUserStats()
        startSessionTimer()
    }, [])

    // Detect problem changes
    useEffect(() => {
        const detectProblem = () => {
            if (ProblemDetectionService.isLeetCodeProblemPage()) {
                const info = ProblemDetectionService.extractProblemInfo()
                setProblemInfo(info)
                setCurrentHintIndex(0)
                setHints([])
            }
        }

        detectProblem()
        const interval = setInterval(detectProblem, 2000)
        return () => clearInterval(interval)
    }, [])

    // Update timer every second
    useEffect(() => {
        if (sessionStartTime) {
            const interval = setInterval(() => {
                setSessionTimer(Math.floor((Date.now() - sessionStartTime) / 1000))
            }, 1000)
            return () => clearInterval(interval)
        }
    }, [sessionStartTime])

    const initializeComponent = async () => {
        try {
            const selectedModel = await selectModel()
            const { apiKey: key } = await getKeyModel(selectedModel)
            setApiKey(key)
            setModel(selectedModel)
        } catch (error) {
            console.error('Error initializing:', error)
        }
    }

    const loadUserStats = async () => {
        try {
            const stats = await ProgressService.getStats()
            setUserStats(stats)
        } catch (error) {
            console.error('Error loading stats:', error)
        }
    }

    const startSessionTimer = () => {
        const startTime = Date.now()
        setSessionStartTime(startTime)
        setSessionTimer(0)
    }

    const generateHints = async () => {
        if (!problemInfo || !apiKey) return

        setIsLoadingHints(true)
        try {
            const hintService = new HintService(apiKey)
            const metadata: ProblemMetadata = {
                title: problemInfo.title,
                difficulty: problemInfo.difficulty || undefined,
                tags: problemInfo.tags,
                problemStatement: problemInfo.problemStatement
            }

            const response = await hintService.generateHints(metadata)
            setHints(response.hints)
            setCurrentHintIndex(0)
        } catch (error) {
            console.error('Error generating hints:', error)
        } finally {
            setIsLoadingHints(false)
        }
    }

    const revealNextHint = () => {
        if (currentHintIndex < hints.length - 1) {
            setCurrentHintIndex(prev => prev + 1)
        }
    }

    const reviewCode = async () => {
        if (!problemInfo || !apiKey || !codeReview.trim()) return

        setIsReviewing(true)
        try {
            const hintService = new HintService(apiKey)
            const metadata: ProblemMetadata = {
                title: problemInfo.title,
                difficulty: problemInfo.difficulty || undefined,
                tags: problemInfo.tags,
                problemStatement: problemInfo.problemStatement
            }

            const language = ProblemDetectionService.getCurrentLanguage()
            const result = await hintService.reviewCode(codeReview, metadata, language)
            setReviewResult(result)
        } catch (error) {
            console.error('Error reviewing code:', error)
        } finally {
            setIsReviewing(false)
        }
    }

    const formatTime = (seconds: number): string => {
        const mins = Math.floor(seconds / 60)
        const secs = seconds % 60
        return `${mins}:${secs.toString().padStart(2, '0')}`
    }

    const getDifficultyColor = (difficulty: string) => {
        switch (difficulty) {
            case 'Easy': return 'bg-green-500/20 text-green-400 border-green-500/30'
            case 'Medium': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
            case 'Hard': return 'bg-red-500/20 text-red-400 border-red-500/30'
            default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30'
        }
    }

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    initial={{ x: 400, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: 400, opacity: 0 }}
                    transition={{ type: "spring", damping: 25, stiffness: 200 }}
                    className="fixed right-0 top-0 h-full w-96 bg-gradient-to-b from-gray-900/95 to-black/95 backdrop-blur-xl border-l border-blue-500/20 shadow-2xl z-50"
                >
                    {/* Header */}
                    <div className="flex items-center justify-between p-4 border-b border-blue-500/20 bg-gradient-to-r from-blue-900/30 to-purple-900/30">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                                <Brain className="w-5 h-5 text-white" />
                            </div>
                            <h2 className="text-lg font-bold text-white">LeetCode Guider</h2>
                        </div>
                        <Button
                            variant="outline"
                            size="icon"
                            onClick={onToggle}
                            className="text-white hover:bg-white/10 border-white/20"
                        >
                            <ChevronRight className="w-5 h-5" />
                        </Button>
                    </div>

                    {/* Problem Info */}
                    {problemInfo && (
                        <div className="p-4 border-b border-blue-500/20">
                            <div className="space-y-2">
                                <h3 className="text-white font-semibold text-sm truncate">
                                    {problemInfo.title}
                                </h3>
                                <div className="flex items-center gap-2">
                                    {problemInfo.difficulty && (
                                        <Badge className={getDifficultyColor(problemInfo.difficulty)}>
                                            {problemInfo.difficulty}
                                        </Badge>
                                    )}
                                    {problemInfo.tags.slice(0, 2).map(tag => (
                                        <Badge key={tag} variant="outline" className="text-xs">
                                            {tag}
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Tab Navigation */}
                    <div className="flex border-b border-blue-500/20">
                        {[
                            { id: 'hints', label: 'Hints', icon: Lightbulb },
                            { id: 'progress', label: 'Progress', icon: BarChart3 },
                            { id: 'review', label: 'Review', icon: Code },
                            { id: 'settings', label: 'Settings', icon: Settings }
                        ].map(({ id, label, icon: Icon }) => (
                            <button
                                key={id}
                                onClick={() => setActiveTab(id as any)}
                                className={`flex-1 flex items-center justify-center gap-1 p-3 text-sm font-medium transition-colors ${activeTab === id
                                    ? 'text-blue-400 border-b-2 border-blue-400 bg-blue-500/10'
                                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                                    }`}
                            >
                                <Icon className="w-4 h-4" />
                                {label}
                            </button>
                        ))}
                    </div>

                    {/* Tab Content */}
                    <ScrollArea className="flex-1 h-[calc(100vh-200px)]">
                        <div className="p-4">
                            {!apiKey && (
                                <div className="space-y-4">
                                    <div className="text-center">
                                        <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                            <Brain className="w-8 h-8 text-white" />
                                        </div>
                                        <h3 className="text-white font-semibold text-lg mb-2">LeetCode Guider</h3>
                                        <p className="text-gray-400 text-sm mb-4">
                                            Configure your API key to start getting AI-powered hints and guidance.
                                        </p>
                                        <Button
                                            onClick={() => chrome.runtime.sendMessage({ action: 'openPopup' })}
                                            className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
                                        >
                                            <Settings className="w-4 h-4 mr-2" />
                                            Configure Extension
                                        </Button>
                                    </div>
                                </div>
                            )}

                            {apiKey && (
                                <>
                                    {activeTab === 'hints' && (
                                        <div className="space-y-4">
                                            <div className="flex items-center justify-between">
                                                <h3 className="text-white font-semibold">AI Hints</h3>
                                                <Button
                                                    onClick={generateHints}
                                                    disabled={isLoadingHints || !apiKey}
                                                    className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
                                                >
                                                    {isLoadingHints ? (
                                                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                    ) : (
                                                        <Zap className="w-4 h-4" />
                                                    )}
                                                    Generate Hints
                                                </Button>
                                            </div>

                                            {hints.length > 0 && (
                                                <div className="space-y-3">
                                                    {hints.slice(0, currentHintIndex + 1).map((hint, index) => (
                                                        <motion.div
                                                            key={index}
                                                            initial={{ opacity: 0, y: 20 }}
                                                            animate={{ opacity: 1, y: 0 }}
                                                            transition={{ delay: index * 0.1 }}
                                                            className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg"
                                                        >
                                                            <div className="flex items-start gap-2">
                                                                <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                                                                    {index + 1}
                                                                </div>
                                                                <p className="text-white text-sm">{hint}</p>
                                                            </div>
                                                        </motion.div>
                                                    ))}

                                                    {currentHintIndex < hints.length - 1 && (
                                                        <Button
                                                            onClick={revealNextHint}
                                                            variant="outline"
                                                            className="w-full border-blue-500/30 text-blue-400 hover:bg-blue-500/10"
                                                        >
                                                            Reveal Next Hint
                                                        </Button>
                                                    )}
                                                </div>
                                            )}

                                            {!apiKey && (
                                                <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                                                    <p className="text-yellow-400 text-sm">
                                                        Please configure your API key in the popup to use AI hints.
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {activeTab === 'progress' && (
                                        <div className="space-y-4">
                                            <div className="flex items-center justify-between">
                                                <h3 className="text-white font-semibold">Your Progress</h3>
                                                <div className="flex items-center gap-2 text-blue-400">
                                                    <Timer className="w-4 h-4" />
                                                    <span className="text-sm font-mono">
                                                        {sessionTimer !== null ? formatTime(sessionTimer) : '0:00'}
                                                    </span>
                                                </div>
                                            </div>

                                            {userStats && (
                                                <div className="grid grid-cols-2 gap-3">
                                                    <Card className="bg-blue-500/10 border-blue-500/20">
                                                        <CardContent className="p-3">
                                                            <div className="text-2xl font-bold text-white">{userStats.totalProblemsSolved}</div>
                                                            <div className="text-xs text-gray-400">Problems Solved</div>
                                                        </CardContent>
                                                    </Card>
                                                    <Card className="bg-purple-500/10 border-purple-500/20">
                                                        <CardContent className="p-3">
                                                            <div className="text-2xl font-bold text-white">{userStats.streak}</div>
                                                            <div className="text-xs text-gray-400">Day Streak</div>
                                                        </CardContent>
                                                    </Card>
                                                </div>
                                            )}

                                            <div className="space-y-2">
                                                <h4 className="text-white font-medium text-sm">Difficulty Breakdown</h4>
                                                {userStats && (
                                                    <div className="space-y-2">
                                                        {Object.entries(userStats.problemsByDifficulty).map(([difficulty, count]) => (
                                                            <div key={difficulty} className="flex items-center justify-between">
                                                                <span className="text-gray-400 text-sm">{difficulty}</span>
                                                                <div className="flex items-center gap-2">
                                                                    <Progress
                                                                        value={(count / userStats.totalProblemsSolved) * 100}
                                                                        className="w-20 h-2"
                                                                    />
                                                                    <span className="text-white text-sm">{count}</span>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    {activeTab === 'review' && (
                                        <div className="space-y-4">
                                            <h3 className="text-white font-semibold">Code Review</h3>

                                            <div className="space-y-2">
                                                <label className="text-gray-400 text-sm">Paste your solution:</label>
                                                <textarea
                                                    value={codeReview}
                                                    onChange={(e) => setCodeReview(e.target.value)}
                                                    placeholder="Paste your code here for AI review..."
                                                    className="w-full h-32 p-3 bg-gray-800/50 border border-gray-600/30 rounded-lg text-white placeholder-gray-400 text-sm resize-none focus:border-blue-500/50 focus:outline-none"
                                                />
                                            </div>

                                            <Button
                                                onClick={reviewCode}
                                                disabled={!codeReview.trim() || isReviewing || !apiKey}
                                                className="w-full bg-gradient-to-r from-green-500 to-blue-600 hover:from-green-600 hover:to-blue-700"
                                            >
                                                {isReviewing ? (
                                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                ) : (
                                                    <CheckCircle className="w-4 h-4" />
                                                )}
                                                Review Code
                                            </Button>

                                            {reviewResult && (
                                                <div className="space-y-3">
                                                    <div className="p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                                                        <h4 className="text-green-400 font-medium text-sm mb-2">Feedback</h4>
                                                        <p className="text-white text-sm">{reviewResult.feedback}</p>
                                                    </div>

                                                    {reviewResult.suggestions && reviewResult.suggestions.length > 0 && (
                                                        <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                                                            <h4 className="text-blue-400 font-medium text-sm mb-2">Suggestions</h4>
                                                            <ul className="space-y-1">
                                                                {reviewResult.suggestions.map((suggestion: string, index: number) => (
                                                                    <li key={index} className="text-white text-sm">• {suggestion}</li>
                                                                ))}
                                                            </ul>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {activeTab === 'settings' && (
                                        <div className="space-y-4">
                                            <h3 className="text-white font-semibold">Settings</h3>

                                            <div className="space-y-3">
                                                <div className="p-3 bg-gray-800/50 border border-gray-600/30 rounded-lg">
                                                    <h4 className="text-white font-medium text-sm mb-2">Current Model</h4>
                                                    <p className="text-gray-400 text-sm">{model || 'Not configured'}</p>
                                                </div>

                                                <div className="p-3 bg-gray-800/50 border border-gray-600/30 rounded-lg">
                                                    <h4 className="text-white font-medium text-sm mb-2">API Status</h4>
                                                    <p className="text-gray-400 text-sm">
                                                        {apiKey ? '✅ Configured' : '❌ Not configured'}
                                                    </p>
                                                </div>

                                                <Button
                                                    onClick={() => chrome.runtime.sendMessage({ action: 'openPopup' })}
                                                    variant="outline"
                                                    className="w-full border-blue-500/30 text-blue-400 hover:bg-blue-500/10"
                                                >
                                                    Open Settings
                                                </Button>
                                            </div>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    </ScrollArea>
                </motion.div>
            )}
        </AnimatePresence>
    )
}

export default FloatingSidebar
