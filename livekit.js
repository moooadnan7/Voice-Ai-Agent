import { Room, RoomEvent } from 'livekit-client';

export class LiveKitService {
    constructor() {
        this.room = null;
        this.audioTrack = null;
    }

    async connect(url, token) {
        try {
            this.room = new Room({
                adaptiveStream: true,
                dynacast: true,
            });

            // Set up event listeners
            this.room.on(RoomEvent.Connected, () => {
                console.log('Connected to LiveKit room');
            });

            this.room.on(RoomEvent.Disconnected, () => {
                console.log('Disconnected from LiveKit room');
            });

            this.room.on(RoomEvent.TrackSubscribed, (track, publication, participant) => {
                console.log('Track subscribed:', track.kind);

                if (track.kind === 'audio') {
                    // Attach audio track to play agent's voice
                    const audioElement = track.attach();
                    document.body.appendChild(audioElement);
                }
            });

            this.room.on(RoomEvent.TrackUnsubscribed, (track) => {
                track.detach().forEach(element => element.remove());
            });

            // Connect to the room
            await this.room.connect(url, token);

            return this.room;
        } catch (error) {
            console.error('Failed to connect to LiveKit:', error);
            throw error;
        }
    }

    async enableMicrophone() {
        try {
            if (!this.room) {
                throw new Error('Not connected to room');
            }

            // Enable microphone
            await this.room.localParticipant.setMicrophoneEnabled(true);

            // Get the audio track
            this.audioTrack = this.room.localParticipant.getTrack('microphone');

            return true;
        } catch (error) {
            console.error('Failed to enable microphone:', error);
            throw error;
        }
    }

    async disableMicrophone() {
        try {
            if (!this.room) {
                return;
            }

            await this.room.localParticipant.setMicrophoneEnabled(false);
            this.audioTrack = null;
        } catch (error) {
            console.error('Failed to disable microphone:', error);
            throw error;
        }
    }

    async disconnect() {
        try {
            if (this.room) {
                await this.room.disconnect();
                this.room = null;
                this.audioTrack = null;
            }
        } catch (error) {
            console.error('Failed to disconnect:', error);
            throw error;
        }
    }

    isConnected() {
        return this.room?.state === 'connected';
    }

    isMicrophoneEnabled() {
        return this.room?.localParticipant?.isMicrophoneEnabled ?? false;
    }
}

export default LiveKitService;
