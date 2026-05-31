import React, { useMemo, useState, useEffect, useRef } from "react";
import {
    useTracks,
    VideoTrack,
    RoomAudioRenderer,
    useLocalParticipant,
    useRemoteParticipants,
    TrackToggle,
    useDisconnectButton,
    useChat,
    useParticipantTracks,
} from "@livekit/components-react";
import { Track } from "livekit-client";
import {
    MicOff,
    PhoneOff,
    MessageSquare,
    Users,
    Maximize2,
    X,
} from "lucide-react";

export function GoogleMeetLayout({ role }) {
    const [showChat, setShowChat] = useState(false);
    const [showParticipants, setShowParticipants] = useState(false);
    const [pinnedId, setPinnedId] = useState(null);
    const [toastMsg, setToastMsg] = useState(null); 
    const remotes = useRemoteParticipants();
    const { localParticipant } = useLocalParticipant();
    const { chatMessages, send } = useChat();
    const prevMsgCount = useRef(0);
    const [unreadMsgCount, setUnreadMsgCount] = useState(0);
    useEffect(() => {
        if (chatMessages.length > prevMsgCount.current) {
            const latestMsg = chatMessages[chatMessages.length - 1];
            if (latestMsg && !latestMsg.from?.isLocal && !showChat) {
                setToastMsg(latestMsg);
                setUnreadMsgCount(prev => prev + 1);
                const timer = setTimeout(() => {
                    setToastMsg(null);
                }, 4000);
                return () => clearTimeout(timer);
            }
        }
        prevMsgCount.current = chatMessages.length;
    }, [chatMessages, showChat]);
    useEffect(() => {
        if (showChat) {
            setUnreadMsgCount(0);
        }
    }, [showChat]);


    const allParticipants = useMemo(() => {
        return [localParticipant, ...remotes];
    }, [localParticipant, remotes]);
    const allCameraTracks = useTracks([Track.Source.Camera], { onlySubscribed: false, showLocal: true });
    const screenShareTracks = useTracks([Track.Source.ScreenShare], { onlySubscribed: true });
    const activeScreenShareTrack = screenShareTracks[0];

    useMemo(() => {
    }, []);

    const teacherParticipant = useMemo(() => {
        return allParticipants.find(p => {
            if (p.metadata) {
                try {
                    const meta = JSON.parse(p.metadata);
                    let roles = [];
                    if (Array.isArray(meta.roles)) roles = meta.roles;
                    else if (meta.role) roles = [meta.role];
                    
                    if (roles.some(r => ["teacher", "lecturer", "admin", "host", "faculty", "main_lecturer", "jr_lecturer", "junior_lecturer"].includes(String(r).toLowerCase()))) {
                        return true;
                    }
                } catch (e) {
                    // ignore
                }
            }
            return false;
        });
    }, [allParticipants]);

    const spotlightSource = useMemo(() => {
        if (activeScreenShareTrack) {
            return { participant: activeScreenShareTrack.participant, track: activeScreenShareTrack, isScreen: true };
        }
        if (teacherParticipant) {
            const track = allCameraTracks.find(t => t.participant.identity === teacherParticipant.identity);
            return { participant: teacherParticipant, track, isScreen: false };
        }
        return null;
    }, [activeScreenShareTrack, teacherParticipant, allCameraTracks]);

    return (
        <div className="flex flex-col h-screen bg-[#202124] text-white font-sans overflow-hidden">
            <div className="flex-1 flex overflow-hidden p-4 gap-4 relative">

                <div className="flex-1 flex relative overflow-hidden items-center justify-center bg-[#202124] rounded-2xl border border-[#3c4043]">

                    {spotlightSource ? (
                        <>
                            <div className="absolute inset-0 z-0 flex items-center justify-center">
                                {spotlightSource.track ? (
                                    <VideoTrack
                                        trackRef={spotlightSource.track}
                                        className={`w-full h-full ${spotlightSource.isScreen ? 'object-contain' : 'object-cover'}`}
                                    />
                                ) : (
                                    <div className="flex flex-col items-center justify-center">
                                        <div className="w-32 h-32 rounded-full bg-purple-600 flex items-center justify-center text-6xl text-white font-bold mb-4 shadow-xl">
                                            {(spotlightSource.participant.name || spotlightSource.participant.identity || "?").charAt(0).toUpperCase()}
                                        </div>
                                        <div className="text-gray-400 mt-2 font-medium">Camera is disabled</div>
                                    </div>
                                )}

                                <div className="absolute top-4 left-4 bg-black/60 text-white px-4 py-2 rounded-lg text-sm font-medium z-10 flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                                    {spotlightSource.isScreen
                                        ? `${spotlightSource.participant.name || spotlightSource.participant.identity} is presenting`
                                        : `${spotlightSource.participant.name || spotlightSource.participant.identity}`
                                    }
                                </div>
                            </div>
                            <div className="absolute bottom-6 right-6 z-20 flex flex-col items-end gap-2">
                                <button
                                    onClick={() => { setShowParticipants(!showParticipants); setShowChat(false); }}
                                    className="bg-[#3c4043] text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-3 border border-gray-600 hover:bg-[#4d5155] transition-colors cursor-pointer"
                                >
                                    <div className="text-sm font-medium flex items-center gap-2">
                                        <Users size={16} />
                                        {allParticipants.length} people here
                                    </div>
                                </button>
                            </div>
                        </>
                    ) : (
                        <div className="flex flex-col items-center justify-center w-full h-full text-gray-400">
                            <div className="w-24 h-24 rounded-full bg-[#3c4043] flex items-center justify-center mb-4 border-2 border-gray-600 shadow-xl">
                                <Users size={40} className="text-gray-500" />
                            </div>
                            <h2 className="text-2xl font-semibold text-white mb-2 tracking-wide">Waiting for Teacher</h2>
                            <p className="text-gray-500">The instructor hasn't joined the video session yet.</p>
                            
                            <div className="absolute bottom-6 right-6 z-20 flex flex-col items-end gap-2">
                                <button
                                    onClick={() => { setShowParticipants(!showParticipants); setShowChat(false); }}
                                    className="bg-[#3c4043] text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-3 border border-gray-600 hover:bg-[#4d5155] transition-colors cursor-pointer"
                                >
                                    <div className="text-sm font-medium flex items-center gap-2">
                                        <Users size={16} />
                                        {allParticipants.length} people here
                                    </div>
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {(showChat || showParticipants) && (
                    <div className="absolute right-4 top-4 bottom-4 w-80 bg-[#3c4043] border border-gray-700 rounded-2xl text-white flex flex-col shadow-2xl z-30 animate-slide-in-right">
                        <div className="p-4 border-b border-gray-600 flex justify-between items-center rounded-t-2xl">
                            <h3 className="font-medium text-lg">
                                {showChat ? "In-call messages" : "Participants"}
                            </h3>
                            <button onClick={() => { setShowChat(false); setShowParticipants(false); }} className="text-gray-300 hover:bg-gray-600 p-1 rounded-full transition-colors">
                                Close
                            </button>
                        </div>
                        <div className="flex-1 p-4 overflow-hidden flex flex-col">
                            {showChat ? (
                                <ChatComponent chatMessages={chatMessages} send={send} />
                            ) : (
                                <ParticipantsList participants={allParticipants} />
                            )}
                        </div>
                    </div>
                )}
            </div>

            {toastMsg && (
                <div className="absolute bottom-24 right-6 bg-[#3c4043] text-white p-4 rounded-xl shadow-2xl border border-gray-600 max-w-sm z-50 animate-fade-in-up">
                    <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-xs font-bold shrink-0">
                            {(toastMsg.from?.name || toastMsg.from?.identity || "?").charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <div className="font-bold text-sm text-blue-300 mb-0.5">
                                {toastMsg.from?.name || toastMsg.from?.identity}
                            </div>
                            <div className="text-sm text-gray-200 line-clamp-2">
                                {toastMsg.message}
                            </div>
                        </div>
                        <button onClick={() => setToastMsg(null)} className="text-gray-400 hover:text-white ml-2">
                            <X size={16} />
                        </button>
                    </div>
                </div>
            )}

            <BottomBar
                showChat={showChat}
                setShowChat={(val) => { setShowChat(val); if (val) setShowParticipants(false); }}
                showParticipants={showParticipants}
                setShowParticipants={(val) => { setShowParticipants(val); if (val) setShowChat(false); }}
                userRole={role}
                unreadMsgCount={unreadMsgCount}
            />

            <RoomAudioRenderer />
        </div >
    );
}

function ParticipantTile({ participant, layoutMode, totalCount, onPin }) {
    let sizeClass = "";
    if (layoutMode === "spotlight") {
        sizeClass = "w-full h-48";
    } else if (layoutMode === "pip") {
        sizeClass = "w-full h-full";
    } else {

        if (totalCount === 1) sizeClass = "w-full h-full max-w-4xl max-h-full";
        else if (totalCount === 2) sizeClass = "w-[48%] h-full"; // 2 side by side
        else if (totalCount <= 4) sizeClass = "w-[48%] h-[48%]"; // 2x2
        else if (totalCount <= 6) sizeClass = "w-[32%] h-[48%]"; // 3x2
        else if (totalCount <= 9) sizeClass = "w-[32%] h-[32%]"; // 3x3
        else if (totalCount <= 12) sizeClass = "w-[24%] h-[32%]"; // 4x3
        else if (totalCount <= 16) sizeClass = "w-[24%] h-[24%]"; // 4x4
        else sizeClass = "w-[19%] h-[19%]"; // 5x5+ (very small)
    }

    const allCameraTracks = useTracks([Track.Source.Camera], { onlySubscribed: false, showLocal: true });
    const cameraTrackRef = allCameraTracks.find(t => t.participant.identity === participant.identity);

    const isCameraEnabled = participant.isCameraEnabled;
    const isMicEnabled = participant.isMicrophoneEnabled;
    let displayName = participant.name;
    if (!displayName) {
        if (participant.identity && participant.identity.startsWith("cm") && participant.identity.length > 10) {
            displayName = `Guest ${participant.identity.substring(0, 4)}`;
        } else {
            displayName = participant.identity || "Unknown";
        }
    }

    return (
        <div className={`${sizeClass} bg-[#3c4043] rounded-2xl overflow-hidden relative shadow-md transition-all flex items-center justify-center group`}>
            {isCameraEnabled && cameraTrackRef ? (
                <VideoTrack
                    trackRef={cameraTrackRef}
                    className="w-full h-full object-cover"
                />
            ) : (
                <div className="w-24 h-24 rounded-full bg-purple-600 flex items-center justify-center text-4xl text-white font-medium select-none">
                    {displayName.charAt(0).toUpperCase()}
                </div>
            )}

            {onPin && layoutMode === 'grid' && (
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                    <button
                        onClick={(e) => { e.stopPropagation(); onPin(); }}
                        className="bg-black/50 text-white p-2 rounded-full hover:bg-black/70"
                        title="Full Screen / Pin"
                    >
                        <Maximize2 size={18} />
                    </button>
                </div>
            )}

            <div className="absolute bottom-3 left-3 flex items-center gap-2 max-w-[80%]">
                <div className="bg-black/30 backdrop-blur-sm px-3 py-1 rounded-full flex items-center gap-2">
                    <span className="text-white text-sm font-medium truncate">
                        {displayName} {participant.isLocal && "(You)"}
                    </span>
                    {!isMicEnabled && (
                        <MicOff size={14} className="text-red-400" />
                    )}
                </div>
            </div>
        </div>
    );
}

function BottomBar({ showChat, setShowChat, showParticipants, setShowParticipants, userRole, unreadMsgCount }) {
    const { buttonProps } = useDisconnectButton({ stopTracks: true });
    const { stopTracks, ...validButtonProps } = buttonProps;
    const { localParticipant } = useLocalParticipant();

    const canPublish = useMemo(() => {
        if (userRole === "teacher" || userRole === "lecturer" || userRole === "admin") {
            return true;
        }
        let isStudent = false;
        let isExplicitTeacher = false;

        if (localParticipant?.metadata) {
            try {
                const meta = JSON.parse(localParticipant.metadata);
                let roles = [];
                if (Array.isArray(meta.roles)) roles = meta.roles;
                else if (meta.role) roles = [meta.role];
                
                if (roles.some(r => String(r).toLowerCase() === "student")) {
                    isStudent = true;
                }
                if (roles.some(r => ["teacher", "lecturer", "admin", "host", "faculty"].includes(String(r).toLowerCase()))) {
                    isExplicitTeacher = true;
                }
            } catch (e) {
                console.warn("Failed to parse participant metadata", e);
            }
        }

        if (isExplicitTeacher) return true;
        if (isStudent) return localParticipant?.permissions?.canPublish ?? false;

        return true; 
    }, [localParticipant?.metadata, localParticipant?.permissions, userRole]);

    const canChat = useMemo(() => {
        if (userRole === "teacher" || userRole === "lecturer" || userRole === "admin") return true;
        let isStudent = false;
        if (localParticipant?.metadata) {
            try {
                const meta = JSON.parse(localParticipant.metadata);
                let roles = [];
                if (Array.isArray(meta.roles)) roles = meta.roles;
                else if (meta.role) roles = [meta.role];
                
                if (roles.some(r => String(r).toLowerCase() === "student")) isStudent = true;
            } catch (e) { }
        }

        if (isStudent) {
            return localParticipant?.permissions?.canPublishData ?? true;
        }

        return true;
    }, [localParticipant?.metadata, localParticipant?.permissions, userRole]);

    return (
        <div className="h-20 flex items-center justify-between px-6 bg-[#202124] mb-2">
            <div className="text-white text-base font-medium min-w-[200px] flex items-center gap-3">
                <img src="/logo.png" alt="App Logo" className="h-6 w-auto" />
                <span className="text-gray-300">
                    {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
                <span className="mx-2 text-gray-400">|</span>
                Meeting
            </div>

            <div className="flex items-center gap-3">
                {canPublish && (
                    <>
                        <CustomToggle source={Track.Source.Microphone} />
                        <CustomToggle source={Track.Source.Camera} />
                        <CustomToggle source={Track.Source.ScreenShare} />
                    </>
                )}

                <button
                    {...validButtonProps}
                    className="p-3 rounded-full bg-red-600 hover:bg-red-700 text-white transition-colors mx-2"
                >
                    <PhoneOff size={24} fill="white" />
                </button>
            </div>

            <div className="flex items-center justify-end gap-3 min-w-[200px]">
                <button
                    onClick={() => setShowParticipants(!showParticipants)}
                    className={`p-3 rounded-full text-white transition-colors ${showParticipants ? 'bg-[#8ab4f8] text-black' : 'hover:bg-[#3c4043]'}`}
                >
                    <Users size={20} fill={showParticipants ? "black" : "none"} />
                </button>
                {canChat && (
                    <button
                        onClick={() => setShowChat(!showChat)}
                        className={`p-3 rounded-full text-white transition-colors relative ${showChat ? 'bg-[#8ab4f8] text-black' : 'hover:bg-[#3c4043]'}`}
                    >
                        <MessageSquare size={20} fill={showChat ? "black" : "none"} />
                        {unreadMsgCount > 0 && (
                            <div className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-[#202124]">
                                {unreadMsgCount > 9 ? "9+" : unreadMsgCount}
                            </div>
                        )}
                    </button>
                )}
            </div>
        </div>
    )
}

function CustomToggle({ source }) {
    return (
        <TrackToggle
            source={source}
            showIcon={true}
            className="!rounded-full !p-3 !bg-[#3c4043] hover:!bg-[#4d5155] data-[enabled=false]:!bg-red-600 text-white border-none flex items-center justify-center w-12 h-12"
        >
        </TrackToggle>
    );
}

function ChatComponent({ chatMessages, send }) {
    const [msg, setMsg] = useState("");

    const handleSend = async () => {
        if (!msg.trim()) return;
        try {
            await send(msg);
            setMsg("");
        } catch (error) {
            console.error("Failed to send message:", error);
        }
    }

    return (
        <div className="flex flex-col h-full">
            <div className="flex-1 overflow-y-auto space-y-4 mb-4">
                {chatMessages.map(m => (
                    <div key={m.timestamp} className="text-sm">
                        <div className="font-semibold text-[13px] text-gray-200">
                            {m.from?.name || m.from?.identity}
                            <span className="text-gray-400 font-normal text-xs ml-1">
                                {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                        </div>
                        <div className="text-gray-300 mt-0.5">{m.message}</div>
                    </div>
                ))}
                {chatMessages.length === 0 && <div className="text-gray-400 text-center mt-10">No messages yet</div>}
            </div>
            <div className="relative">
                <input
                    className="w-full bg-[#202124] text-white border border-gray-600 rounded-full px-4 py-3 text-sm outline-none focus:ring-1 focus:ring-blue-500 placeholder-gray-400"
                    placeholder="Send a message..."
                    value={msg}
                    onChange={e => setMsg(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleSend()}
                />
            </div>
        </div>
    )
}

function ParticipantsList({ participants }) {
    return (
        <div className="flex flex-col h-full overflow-y-auto">
            <div className="text-sm text-gray-400 mb-2">{participants.length} contributors</div>
            {participants.map(p => {
                let displayName = p.name;
                if (!displayName) {
                    if (p.identity && p.identity.startsWith("cm") && p.identity.length > 10) {
                        displayName = `Guest ${p.identity.substring(0, 4)}`;
                    } else {
                        displayName = p.identity || "Unknown";
                    }
                }
                return (
                    <div key={p.identity} className="flex items-center gap-3 py-2 border-b border-gray-600 last:border-0">
                        <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-white text-xs font-bold">
                            {displayName.charAt(0).toUpperCase()}
                        </div>
                        <div className="text-sm font-medium text-gray-200 truncate flex-1">
                            {displayName} {p.isLocal && "(You)"}
                        </div>
                        <div className="flex gap-2 text-gray-400">
                            {!p.isMicrophoneEnabled && <MicOff size={14} />}
                        </div>
                    </div>
                )
            })}
        </div>
    )
}
