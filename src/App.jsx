import React, { useRef, useState } from "react";

export default function WebRTCManual() {
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);

  const [pc, setPc] = useState(null);
  const [offerText, setOfferText] = useState("");
  const [answerText, setAnswerText] = useState("");
  const [iceText, setIceText] = useState("");
  const [remoteIceText, setRemoteIceText] = useState("");
  const [status, setStatus] = useState("Idle");

  const configuration = {
    iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
  };

  // 🖥 Start Screen Share
  const startScreenShare = async () => {
    setStatus("Starting screen share...");

    const stream = await navigator.mediaDevices.getDisplayMedia({
      video: true,
      audio: true
    });

    localVideoRef.current.srcObject = stream;

    const peerConnection = new RTCPeerConnection(configuration);

    stream.getTracks().forEach(track => {
      peerConnection.addTrack(track, stream);
    });

    // Remote stream
    peerConnection.ontrack = event => {
      remoteVideoRef.current.srcObject = event.streams[0];
    };

    // ICE gathering
    peerConnection.onicecandidate = event => {
      if (event.candidate) {
        setIceText(prev => prev + JSON.stringify(event.candidate) + "\n\n");
      }
    };

    // Connection state listener
    peerConnection.onconnectionstatechange = () => {
      setStatus("Connection State: " + peerConnection.connectionState);
    };

    // Signaling state listener
    peerConnection.onsignalingstatechange = () => {
      console.log("Signaling:", peerConnection.signalingState);
    };

    setPc(peerConnection);
    setStatus("Screen Share Ready");
  };

  // 📤 Create Offer
  const createOffer = async () => {
    setStatus("Creating Offer...");
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    setOfferText(JSON.stringify(offer));
    setStatus("Offer Created ✔");
  };

  // 📥 Create Answer
  const createAnswer = async () => {
    setStatus("Creating Answer...");
    const offer = new RTCSessionDescription(JSON.parse(offerText));
    await pc.setRemoteDescription(offer);

    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    setAnswerText(JSON.stringify(answer));
    setStatus("Answer Created ✔");
  };

  // 📥 Add Answer
  const addAnswer = async () => {
    setStatus("Adding Answer...");
    const answer = new RTCSessionDescription(JSON.parse(answerText));
    await pc.setRemoteDescription(answer);
    setStatus("Answer Added ✔");
  };

  // ❄ Add Remote ICE Candidate
  const addRemoteIce = async () => {
    const candidates = remoteIceText.trim().split("\n\n");

    for (let c of candidates) {
      if (c) {
        await pc.addIceCandidate(new RTCIceCandidate(JSON.parse(c)));
      }
    }

    setStatus("Remote ICE Added ✔");
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Manual WebRTC Screen Share (Advanced)</h2>

      <h3>Status: {status}</h3>

      <button onClick={startScreenShare}>Start Screen Share</button>
      <button onClick={createOffer}>Create Offer</button>
      <button onClick={createAnswer}>Create Answer</button>
      <button onClick={addAnswer}>Add Answer</button>
      <button onClick={addRemoteIce}>Add Remote ICE</button>

      <div style={{ display: "flex", gap: 20, marginTop: 20 }}>
        <video ref={localVideoRef} autoPlay playsInline width="300" />
        <video ref={remoteVideoRef} autoPlay playsInline width="300" />
      </div>

      <h3>Offer</h3>
      <textarea
        rows="5"
        cols="60"
        value={offerText}
        onChange={e => setOfferText(e.target.value)}
      />

      <h3>Answer</h3>
      <textarea
        rows="5"
        cols="60"
        value={answerText}
        onChange={e => setAnswerText(e.target.value)}
      />

      <h3>Your ICE Candidates</h3>
      <textarea
        rows="5"
        cols="60"
        value={iceText}
        readOnly
      />

      <h3>Paste Remote ICE Candidates</h3>
      <textarea
        rows="5"
        cols="60"
        value={remoteIceText}
        onChange={e => setRemoteIceText(e.target.value)}
      />
    </div>
  );
}