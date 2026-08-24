import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
    getDatabase,
    ref,
    set,
    onValue,
    onDisconnect
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";


// ============================================================
// FIREBASE CONFIGURATION
// MARJORIEE PROJECT
// ============================================================

const firebaseConfig = {
    apiKey: "AIzaSyCN5MFTQ5fsVjnLY79kNe3YkDRPrbIoH5Y",
    authDomain: "marjoriee-f48ef.firebaseapp.com",
    databaseURL: "https://marjoriee-f48ef-default-rtdb.firebaseio.com",
    projectId: "marjoriee-f48ef",
    storageBucket: "marjoriee-f48ef.firebasestorage.app",
    messagingSenderId: "828309284499",
    appId: "1:828309284499:web:79a65eae1c6c784f4ecf66",
    measurementId: "G-WE2HQQLPJY"
};


// ============================================================
// INITIALIZE FIREBASE
// ============================================================

const app = initializeApp(firebaseConfig);

const db = getDatabase(app);


// ============================================================
// HTML ELEMENTS
// ============================================================

const intervalInput =
    document.getElementById("interval");

const startBtn =
    document.getElementById("startBtn");

const countdown =
    document.getElementById("countdown");

const intervalDisplay =
    document.getElementById("intervalDisplay");

const recordCount =
    document.getElementById("recordCount");

const sensorTable =
    document.getElementById("sensorTable");

const statusDot =
    document.getElementById("statusDot");

const statusText =
    document.getElementById("statusText");

const collectionState =
    document.getElementById("collectionState");


// ============================================================
// VARIABLES
// ============================================================

let running = false;

let selectedInterval = 0;

let secondsLeft = 0;

let countdownTimer = null;

let currentDate = "";

let controlRef = null;


// ============================================================
// GET CURRENT DATE
// FORMAT: YYYY-MM-DD
// ============================================================

function getToday() {

    const now = new Date();

    const year =
        now.getFullYear();

    const month =
        String(
            now.getMonth() + 1
        ).padStart(2, "0");

    const day =
        String(
            now.getDate()
        ).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


// ============================================================
// GET TIMESTAMP
// ============================================================

function getTimestamp() {

    return Date.now();

}


// ============================================================
// SHOW OFFLINE
// ============================================================

function showOffline() {

    if (statusDot) {

        statusDot.classList.remove(
            "online"
        );

    }

    if (statusText) {

        statusText.textContent =
            "Offline";

    }

}


// ============================================================
// SHOW ONLINE
// ============================================================

function showOnline() {

    if (statusDot) {

        statusDot.classList.add(
            "online"
        );

    }

    if (statusText) {

        statusText.textContent =
            "Online";

    }

}


// ============================================================
// STOP LOCAL COUNTDOWN
// ============================================================

function stopCountdown() {

    if (
        countdownTimer !== null
    ) {

        clearInterval(
            countdownTimer
        );

        countdownTimer =
            null;

    }

}


// ============================================================
// START LOCAL COUNTDOWN
// ============================================================

function startCountdown(seconds) {

    stopCountdown();

    secondsLeft =
        seconds;

    if (countdown) {

        countdown.textContent =
            secondsLeft;

    }

    updateTimerProgress();

    countdownTimer =
        setInterval(() => {

            if (!running) {

                return;

            }

            secondsLeft--;

            if (
                secondsLeft <= 0
            ) {

                secondsLeft =
                    selectedInterval;

            }

            if (countdown) {

                countdown.textContent =
                    secondsLeft;

            }

            updateTimerProgress();

        }, 1000);

}


// ============================================================
// TIMER PROGRESS
// ============================================================

function updateTimerProgress() {

    const progress =
        document.getElementById(
            "timerProgress"
        );

    if (!progress) {

        return;

    }

    if (
        selectedInterval <= 0
    ) {

        progress.style.width =
            "0%";

        return;

    }

    const percentage =
        (
            (selectedInterval - secondsLeft) /
            selectedInterval
        ) * 100;

    progress.style.width =
        `${Math.max(
            0,
            Math.min(
                100,
                percentage
            )
        )}%`;

}


// ============================================================
// RESET DISPLAY
// ============================================================

function resetDisplay() {

    stopCountdown();

    running =
        false;

    selectedInterval =
        0;

    secondsLeft =
        0;

    if (countdown) {

        countdown.textContent =
            "—";

    }

    if (intervalDisplay) {

        intervalDisplay.textContent =
            "—";

    }

    if (collectionState) {

        collectionState.textContent =
            "Waiting";

    }

    if (startBtn) {

        startBtn.disabled =
            false;

        startBtn.textContent =
            "Start Collection";

    }

    updateTimerProgress();

}


// ============================================================
// START COLLECTION
// ============================================================

async function startCollection() {

    const value =
        Number(
            intervalInput.value
        );


    // --------------------------------------------------------
    // VALIDATION
    // --------------------------------------------------------

    if (
        !Number.isFinite(value) ||
        value < 1
    ) {

        alert(
            "Please enter a valid interval in seconds."
        );

        intervalInput.focus();

        return;

    }


    selectedInterval =
        Math.floor(value);

    currentDate =
        getToday();


    // --------------------------------------------------------
    // DATE-BASED CONTROL
    // --------------------------------------------------------

    controlRef =
        ref(
            db,
            `${currentDate}/control`
        );


    try {

        // ----------------------------------------------------
        // ON DISCONNECT
        // ----------------------------------------------------

        await onDisconnect(
            controlRef
        ).set({

            active: false,

            interval:
                selectedInterval,

            updatedAt:
                getTimestamp()

        });


        // ----------------------------------------------------
        // START CONTROL
        // ----------------------------------------------------

        await set(
            controlRef,
            {

                active: true,

                interval:
                    selectedInterval,

                updatedAt:
                    getTimestamp()

            }
        );


        // ----------------------------------------------------
        // UPDATE WEBSITE
        // ----------------------------------------------------

        running =
            true;

        intervalDisplay.textContent =
            `${selectedInterval} sec`;

        if (collectionState) {

            collectionState.textContent =
                "Running";

        }

        startBtn.disabled =
            true;

        startBtn.textContent =
            "Collection Running";

        startCountdown(
            selectedInterval
        );

        showOnline();


        console.log(
            "Website control ready."
        );

        console.log(
            "Collection started."
        );

        console.log(
            "Date:",
            currentDate
        );

        console.log(
            "Control path:",
            `${currentDate}/control`
        );

        console.log(
            "Interval:",
            selectedInterval
        );

    }

    catch (error) {

        console.error(
            "Failed to start collection:",
            error
        );

        running =
            false;

        alert(
            "Unable to start collection. Check Firebase connection and database rules."
        );

    }

}


// ============================================================
// STOP COLLECTION
// ============================================================

async function stopCollection() {

    if (
        !controlRef
    ) {

        return;

    }


    try {

        await set(
            controlRef,
            {

                active: false,

                interval:
                    selectedInterval,

                updatedAt:
                    getTimestamp()

            }
        );

        console.log(
            "Collection stopped."
        );

    }

    catch (error) {

        console.error(
            "Failed to stop collection:",
            error
        );

    }


    running =
        false;

    stopCountdown();


    if (countdown) {

        countdown.textContent =
            "—";

    }

    if (collectionState) {

        collectionState.textContent =
            "Waiting";

    }

    if (startBtn) {

        startBtn.disabled =
            false;

        startBtn.textContent =
            "Start Collection";

    }

    showOffline();

    updateTimerProgress();

}


// ============================================================
// START BUTTON
// ============================================================

if (startBtn) {

    startBtn.addEventListener(
        "click",
        startCollection
    );

}


// ============================================================
// LISTEN TO TODAY'S FIREBASE DATA
// ============================================================

function listenToDateData() {

    const today =
        getToday();

    const dateRef =
        ref(
            db,
            today
        );


    onValue(
        dateRef,
        (snapshot) => {

            if (
                !snapshot.exists()
            ) {

                showEmptyTable();

                return;

            }


            const data =
                snapshot.val();

            const records = [];


            Object.entries(
                data
            ).forEach(
                ([key, value]) => {


                    // IGNORE CONTROL

                    if (
                        key === "control"
                    ) {

                        return;

                    }


                    // ONLY OBJECT RECORDS

                    if (
                        typeof value !==
                        "object" ||
                        value === null
                    ) {

                        return;

                    }


                    records.push({

                        time:
                            key,

                        float:
                            value.float ??
                            "—",

                        int:
                            value.int ??
                            "—",

                        string:
                            value.string ??
                            "—"

                    });

                }
            );


            // NEWEST FIRST

            records.reverse();


            if (recordCount) {

                recordCount.textContent =
                    records.length;

            }


            if (
                records.length === 0
            ) {

                showEmptyTable();

                return;

            }


            renderRecords(
                records,
                today
            );

        },

        (error) => {

            console.error(
                "Realtime Database listener error:",
                error
            );

            showEmptyTable();

        }
    );

}


// ============================================================
// EMPTY TABLE
// ============================================================

function showEmptyTable() {

    if (recordCount) {

        recordCount.textContent =
            "0";

    }


    if (sensorTable) {

        sensorTable.innerHTML = `

            <tr>

                <td
                    colspan="5"
                    class="empty-row"
                >

                    <div class="empty-content">

                        <span class="empty-icon">
                            ◌
                        </span>

                        <strong>
                            No records yet
                        </strong>

                        <small>
                            Start collection to receive ESP32 data.
                        </small>

                    </div>

                </td>

            </tr>

        `;

    }

}


// ============================================================
// RENDER RECORDS
// ============================================================

function renderRecords(
    records,
    date
) {

    if (!sensorTable) {

        return;

    }


    sensorTable.innerHTML = "";


    records.forEach(
        (record) => {

            const row =
                document.createElement(
                    "tr"
                );


            const dateCell =
                document.createElement(
                    "td"
                );

            dateCell.textContent =
                date;


            const timeCell =
                document.createElement(
                    "td"
                );

            timeCell.textContent =
                formatTime(
                    record.time
                );


            const floatCell =
                document.createElement(
                    "td"
                );

            floatCell.textContent =
                record.float;


            const intCell =
                document.createElement(
                    "td"
                );

            intCell.textContent =
                record.int;


            const stringCell =
                document.createElement(
                    "td"
                );

            stringCell.textContent =
                record.string;


            row.appendChild(
                dateCell
            );

            row.appendChild(
                timeCell
            );

            row.appendChild(
                floatCell
            );

            row.appendChild(
                intCell
            );

            row.appendChild(
                stringCell
            );


            sensorTable.appendChild(
                row
            );

        }
    );

}


// ============================================================
// FORMAT TIME
// ============================================================

function formatTime(time) {

    if (
        typeof time !==
        "string"
    ) {

        return time;

    }

    return time.replace(
        /-/g,
        ":"
    );

}


// ============================================================
// PAGE VISIBILITY
// ============================================================

window.addEventListener(
    "pagehide",
    () => {

        if (controlRef) {

            console.log(
                "Page closed. Firebase onDisconnect will stop collection."
            );

        }

    }
);


// ============================================================
// INITIALIZE
// ============================================================

function initializeWebsite() {

    currentDate =
        getToday();

    console.log(
        "Current date:",
        currentDate
    );

    console.log(
        "Control path:",
        `${currentDate}/control`
    );

    showOffline();

    if (intervalDisplay) {

        intervalDisplay.textContent =
            "—";

    }

    if (countdown) {

        countdown.textContent =
            "—";

    }

    if (collectionState) {

        collectionState.textContent =
            "Waiting";

    }

    listenToDateData();

}


// ============================================================
// RUN
// ============================================================

initializeWebsite();