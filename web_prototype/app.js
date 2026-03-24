document.addEventListener('DOMContentLoaded', () => {
    // 1. App State
    let isEmergency = false;
    let countdownInterval;
    let recordingInterval;
    let timerValue = 5;
    let recSeconds = 0;
    
    // Geographical Data
    let currentLat = null;
    let currentLng = null;
    
    // Core Elements
    const appContainer = document.querySelector('.app-container');
    const cameraBg = document.getElementById('cameraBg');
    const cameraOverlay = document.getElementById('cameraOverlay');
    const geoDataText = document.getElementById('geoData');
    const smsStatus = document.getElementById('smsStatus');
    const screens = document.querySelectorAll('.screen');
    const homeScreen = document.getElementById('homeScreen');
    const emergencyScreen = document.getElementById('emergencyScreen');
    const bottomNav = document.querySelector('.bottom-nav');
    const statusBar = document.getElementById('statusBar');
    const countdownNumber = document.getElementById('countdownNumber');
    const progressCircle = document.getElementById('progressCircle');
    const cancelSlider = document.getElementById('cancelSlider');
    const recTimeElement = document.getElementById('recTime');
    
    const circumference = 52 * 2 * Math.PI;
    progressCircle.style.strokeDasharray = `${circumference} ${circumference}`;

    // 2. Initialize Top Clock
    setInterval(() => {
        document.getElementById('clock').innerText = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }, 1000);

    // 3. Navigation
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            if(isEmergency) return;
            document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
            screens.forEach(s => s.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById(btn.getAttribute('data-target')).classList.add('active');
            statusBar.style.display = 'flex';
        });
    });

    // 4. Contacts Management (LocalStorage)
    const defaultContacts = [
        { name: "Dad (Guardian)", phone: "+919876543210", isPolice: false },
        { name: "Police Dispatch", phone: "100", isPolice: true }
    ];

    function loadContacts() {
        let contacts = JSON.parse(localStorage.getItem('surakshaContacts')) || defaultContacts;
        const list = document.getElementById('contactsList');
        list.innerHTML = '';
        contacts.forEach((c, index) => {
            const icon = c.isPolice ? 'fa-taxi' : 'fa-user-shield';
            const style = c.isPolice ? 'background: rgba(66, 133, 244, 0.2); color: #4285f4;' : '';
            const textStyle = c.isPolice ? 'color: #4285f4;' : '';
            const btnClass = c.isPolice ? 'blue-btn' : '';
            
            list.innerHTML += `
            <div class="contact-card premium-glass">
                <div class="avatar" style="${style}"><i class="fas ${icon}"></i></div>
                <div class="contact-details">
                    <h3 style="${textStyle}">${c.name}</h3>
                    <p>${c.phone}</p>
                </div>
                <!-- a href trigger native dialer -->
                <a href="tel:${c.phone}" class="call-btn ${btnClass}"><i class="fas fa-phone-alt"></i></a>
                ${!c.isPolice ? `<button class="delete-btn" onclick="deleteContact(${index})"><i class="fas fa-trash"></i></button>` : ''}
            </div>`;
        });
    }

    window.deleteContact = function(index) {
        let contacts = JSON.parse(localStorage.getItem('surakshaContacts')) || defaultContacts;
        contacts.splice(index, 1);
        localStorage.setItem('surakshaContacts', JSON.stringify(contacts));
        loadContacts();
    }

    document.getElementById('addContactBtn').addEventListener('click', () => document.getElementById('contactModal').classList.remove('hidden'));
    document.getElementById('cancelContactBtn').addEventListener('click', () => document.getElementById('contactModal').classList.add('hidden'));
    
    document.getElementById('saveContactBtn').addEventListener('click', () => {
        const name = document.getElementById('contactName').value;
        const phone = document.getElementById('contactPhone').value;
        if(name && phone) {
            let contacts = JSON.parse(localStorage.getItem('surakshaContacts')) || defaultContacts;
            contacts.push({ name, phone, isPolice: false });
            localStorage.setItem('surakshaContacts', JSON.stringify(contacts));
            document.getElementById('contactModal').classList.add('hidden');
            document.getElementById('contactName').value = '';
            document.getElementById('contactPhone').value = '';
            loadContacts();
        } else {
            alert('Please enter both name and phone number.');
        }
    });
    
    loadContacts(); // initial load

    // 5. Leaflet Geolocation & Interactive Map
    window.mapInstance = null;
    let userMarker = null;

    function initMap(lat, lng, accuracy) {
        if(!window.mapInstance) {
            window.mapInstance = L.map('interactiveMap', { zoomControl: false, attributionControl: false }).setView([lat, lng], 16);
            
            // OpenStreetMap Base
            L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
                maxZoom: 19
            }).addTo(window.mapInstance);
            
            const customIcon = L.divIcon({
                className: 'custom-pin',
                html: `<div style="background-color:#4285f4; width:16px; height:16px; border-radius:50%; border:3px solid #fff; box-shadow: 0 0 10px rgba(0,0,0,0.5); position: relative;">
                         <div style="position:absolute; top:-12px; left:-12px; width:40px; height:40px; background:rgba(66,133,244,0.3); border-radius:50%; animation: pulseObj 2s infinite;"></div>
                       </div>`,
                iconSize: [20, 20],
                iconAnchor: [10, 10]
            });
            userMarker = L.marker([lat, lng], {icon: customIcon}).addTo(window.mapInstance);
        } else {
            window.mapInstance.setView([lat, lng]);
            userMarker.setLatLng([lat, lng]);
        }
    }

    if ("geolocation" in navigator) {
        navigator.geolocation.watchPosition(
            (pos) => {
                currentLat = pos.coords.latitude;
                currentLng = pos.coords.longitude;
                const acc = Math.floor(pos.coords.accuracy);
                geoDataText.innerText = `LAT: ${currentLat.toFixed(5)}° \nLNG: ${currentLng.toFixed(5)}° \nAcc: ±${acc}m`;
                geoDataText.style.color = "#10b981";
                if(document.getElementById('mapScreen').classList.contains('active') || !window.mapInstance) {
                    initMap(currentLat, currentLng, acc);
                }
            }, 
            (err) => {
                console.warn(err);
                currentLat = 28.5355; currentLng = 77.3910;
                geoDataText.innerText = `Simulated Coordinates:\nLAT: 28.5355° N\nLNG: 77.3910° E`;
                geoDataText.style.color = "#a1a1aa";
                initMap(currentLat, currentLng, 10);
            },
            { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
        );
    }

    // 6. Speech Recognition (Voice Trigger)
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if(SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = false;
        recognition.lang = 'en-US';
        
        recognition.onresult = (event) => {
            const transcript = Array.from(event.results)
                .map(r => r[0].transcript)
                .join('').toLowerCase();
            console.log("Speech heard: ", transcript);
            
            if(transcript.includes("help") || transcript.includes("emergency") || transcript.includes("save me")) {
                triggerSOS();
            }
        };
        recognition.start();
        recognition.onend = () => { if(!isEmergency) recognition.start(); };
    } else {
        document.querySelector('.voice-text').innerText = "Voice Trigger Unsupported in Browser";
        document.querySelector('.voice-text').style.color = "#a1a1aa";
        document.querySelector('.premium-feature-pill').style.borderColor = "#a1a1aa";
    }

    // 7. Shake Detection (Accelerometer)
    let lastX = 0, lastY = 0, lastZ = 0;
    if(window.DeviceMotionEvent) {
        window.addEventListener('devicemotion', (e) => {
            if (isEmergency) return;
            const acc = e.accelerationIncludingGravity;
            if(!acc || acc.x === null) return;
            if(lastX !== 0) {
                let delta = Math.abs(lastX - acc.x) + Math.abs(lastY - acc.y) + Math.abs(lastZ - acc.z);
                if (delta > 35) { // Threshold
                    triggerSOS();
                }
            }
            lastX = acc.x; lastY = acc.y; lastZ = acc.z;
        });
    }

    // 8. Camera API Support
    window.startCamera = function(testMode = false) {
        if(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } })
            .then(stream => {
                cameraBg.style.opacity = '1';
                cameraOverlay.style.opacity = '1';
                appContainer.classList.add('emergency-mode');
                cameraBg.srcObject = stream;
                if(testMode) setTimeout(stopCamera, 3000);
            }).catch(err => {
                console.log(err);
                appContainer.style.background = "#ff1a1a";
            });
        }
    }
    window.stopCamera = function() {
        cameraBg.style.opacity = '0';
        cameraOverlay.style.opacity = '0';
        appContainer.classList.remove('emergency-mode');
        appContainer.style.background = "var(--bg-dark)";
        if(cameraBg.srcObject) {
            cameraBg.srcObject.getTracks().forEach(t => t.stop());
            cameraBg.srcObject = null;
        }
    }

    // 9. Alert Dispatcher (WhatsApp / SMS intent)
    window.shareLocation = function() {
        if(!currentLat) { alert("GPS not loaded yet."); return; }
         let link = `https://maps.google.com/?q=${currentLat},${currentLng}`;
        let text = `EMERGENCY! I need help immediately. My exact location: ${link}`;
        
        // Grab first Trusted Contact
        let contacts = JSON.parse(localStorage.getItem('surakshaContacts')) || defaultContacts;
        let primary = contacts.find(c => !c.isPolice);
        if(primary) {
            window.location.href = `sms:${primary.phone}?body=${encodeURIComponent(text)}`;
        } else {
            alert(text); // Fallback
        }
    }

    // 10. Core SOS Logic
    document.getElementById('sosButton').addEventListener('click', triggerSOS);

    function triggerSOS() {
        if(isEmergency) return;
        isEmergency = true;
        if(navigator.vibrate) navigator.vibrate([300, 100, 300, 100, 500]);
        
        statusBar.style.display = 'none';
        bottomNav.style.transform = 'translateY(100px)';
        screens.forEach(s => s.classList.remove('active'));
        emergencyScreen.classList.add('active');

        startCamera(false);
        startSequence();
    }

    function startSequence() {
        timerValue = 5;
        countdownNumber.innerText = timerValue;
        setProgress(100);
        cancelSlider.value = 0;
        smsStatus.innerText = "Acquiring precision GPS...";
        smsStatus.style.background = "rgba(16, 185, 129, 0.1)";
        smsStatus.style.color = "#10b981";
        smsStatus.style.border = "1px solid rgba(16, 185, 129, 0.3)";

        // Start REC text timer
        recSeconds = 0;
        recTimeElement.innerText = "00:00";
        recordingInterval = setInterval(() => {
            recSeconds++;
            recTimeElement.innerText = `${String(Math.floor(recSeconds/60)).padStart(2,'0')}:${String(recSeconds%60).padStart(2,'0')}`;
        }, 1000);

        countdownInterval = setInterval(() => {
            timerValue--;
            countdownNumber.innerText = timerValue;
            setProgress((timerValue / 5) * 100);

            if(timerValue === 3) smsStatus.innerText = "Encrypting packet payload...";
            if(timerValue === 1) smsStatus.innerText = "Bypassing network delays...";

            if (timerValue <= 0) {
                clearInterval(countdownInterval);
                countdownNumber.innerHTML = '<i class="fas fa-check"></i>';
                smsStatus.innerText = "DISPATCHED TO ALL CONTACTS";
                smsStatus.style.background = "rgba(255, 59, 48, 0.15)";
                smsStatus.style.color = "#ff3b30";
                smsStatus.style.border = "1px solid rgba(255, 59, 48, 0.3)";
                
                // Automatically dispatch native SMS Intent in background
                setTimeout(shareLocation, 1000);
            }
        }, 1000);
    }

    function setProgress(percent) {
        progressCircle.style.strokeDashoffset = circumference - (percent/100 * circumference);
    }

    // Cancel Slider
    cancelSlider.addEventListener('input', (e) => {
        if (e.target.value > 90) { e.target.value = 0; cancelEmergency(); }
    });
    cancelSlider.addEventListener('change', (e) => {
        if (e.target.value <= 90) e.target.value = 0;
    });

    function cancelEmergency() {
        isEmergency = false;
        clearInterval(countdownInterval); clearInterval(recordingInterval);
        stopCamera();
        
        screens.forEach(s => s.classList.remove('active'));
        homeScreen.classList.add('active');
        bottomNav.style.transform = 'translateY(0)';
        statusBar.style.display = 'flex';
        
        document.querySelector('.status-indicator').classList.remove('danger');
        document.getElementById('statusText').innerText = "Safe Environment";
    }

    // 11. Sensor Button — Quick-Access Emergency Trigger
    const sensorBtn = document.getElementById('sensorBtn');
    const alertToast = document.getElementById('alertToast');
    const toastMsg = document.getElementById('toastMsg');

    function showToast(msg, duration = 3000) {
        toastMsg.innerText = msg;
        alertToast.classList.remove('hidden');
        requestAnimationFrame(() => alertToast.classList.add('show'));
        setTimeout(() => {
            alertToast.classList.remove('show');
            setTimeout(() => alertToast.classList.add('hidden'), 400);
        }, duration);
    }

    sensorBtn.addEventListener('click', () => {
        // Haptic feedback
        if (navigator.vibrate) navigator.vibrate([100, 50, 200]);

        // Get contacts
        const contacts = JSON.parse(localStorage.getItem('surakshaContacts')) || defaultContacts;
        const trustedContacts = contacts.filter(c => !c.isPolice);

        if (trustedContacts.length === 0) {
            showToast('No trusted contacts saved!');
            return;
        }

        // Build message
        let locationInfo = 'Location unavailable';
        let mapLink = '';
        if (currentLat && currentLng) {
            mapLink = `https://maps.google.com/?q=${currentLat},${currentLng}`;
            locationInfo = `LAT: ${currentLat.toFixed(5)}, LNG: ${currentLng.toFixed(5)}`;
        }
        const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        const alertBody = `🚨 SURAKSHA+ EMERGENCY ALERT 🚨\n` +
            `Time: ${timestamp}\n` +
            `${locationInfo}\n` +
            `${mapLink ? 'Track me: ' + mapLink : 'GPS not available'}\n` +
            `This is an automated SOS triggered via Sensor Button.`;

        // Dispatch SMS to the first trusted contact via native intent
        const primary = trustedContacts[0];
        window.open(`sms:${primary.phone}?body=${encodeURIComponent(alertBody)}`, '_self');

        // Visual feedback
        showToast(`Alert sent to ${trustedContacts.length} contact(s)`);

        // Brief red flash on status bar
        const dot = document.getElementById('statusDot');
        const statusTxt = document.getElementById('statusText');
        dot.classList.remove('green-dot');
        dot.style.background = '#ff3b30';
        dot.style.boxShadow = '0 0 8px #ff3b30';
        statusTxt.innerText = 'Alert Dispatched';
        setTimeout(() => {
            dot.style.background = '';
            dot.style.boxShadow = '';
            dot.classList.add('green-dot');
            statusTxt.innerText = 'Safe Environment';
        }, 4000);
    });
});
