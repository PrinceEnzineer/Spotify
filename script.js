let songs;
let currSong = new Audio();
let currFolder;
// Math.floor(seconds / 60) → gets minutes
// seconds % 60 → gets remaining seconds
// padStart(2, '0') → ensures double digits like 01, 09
function secondsToMMSS(seconds) {
    const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
    const secs = String(Math.floor(seconds % 60)).padStart(2, '0');
    return `${mins}:${secs}`;
}

async function getSongs(folder) {
    currFolder = folder;
    let a = await fetch(`http://127.0.0.1:5500/${folder}/`);
    let response = await a.text();
    let div = document.createElement("div");
    div.innerHTML = response;
    let aTag = div.getElementsByTagName("a");
    songs = []
    for (let index = 0; index < aTag.length; index++) {
        const element = aTag[index];
        if (element.href.endsWith(".m4a")) {
            songs.push(element.href.split(`/${folder}/`)[1])
        }
    }
    let songUl = document.querySelector(".songList").getElementsByTagName('ul')[0];
    songUl.innerHTML = "";
    for (const song of songs) {
        songUl.innerHTML = songUl.innerHTML + `<li>
                            <img src="./ImgFolder/music.svg" alt="">
                            <div class="info">
                                <div>${song.replaceAll("%20", "")}</div>
                                <div>Prince</div>
                            </div>
                            <span class="playNow">Play Now
                            <img src="./ImgFolder/play.svg" alt="">
                            </span> </li>`
    }
    //Attach an event listner to each song
    //Converts the HTMLCollection from getElementsByTagName into a real array so we can use .forEach().
    Array.from(document.querySelector(".songList").getElementsByTagName("li")).forEach(e => {
        e.addEventListener("click", element => {
            //Finds the element with class .info
            //Gets the first child (likely the song title)
            //Reads its HTML (song name)
            //Removes any extra spaces using .trim()
            playMusic(e.querySelector(".info").firstElementChild.innerHTML.trim());
        })
    });
}
const playMusic = (track, pause = false) => {
    // let audio = new Audio("/songs/" + track )
    currSong.src = `/${currFolder}/` + track;
    if (!pause) {
        currSong.play();
        playBtn.src = "./imgFolder/pause.svg"
    }
    document.querySelector(".songInfo").innerHTML = track;
    document.querySelector(".songTime").innerHTML = "00/00"
}

async function displayAlbums() {
    let a = await fetch(`http://127.0.0.1:5500/songs/`);
    let response = await a.text();
    let div = document.createElement("div");
    div.innerHTML = response;
    let anchors = div.getElementsByTagName("a");
    let cardContainer = document.querySelector(".cardContainer")
    let array = Array.from(anchors)
    for (let index = 0; index < array.length; index++) {
        const e = array[index];

        if (e.href.includes("/songs/")) {
            let folder = e.href.split("/").slice(-1)[0]

            //Get the meta data
            let a = await fetch(`http://127.0.0.1:5500/songs/${folder}/info.json`);
            let response = await a.json();
            cardContainer.innerHTML = cardContainer.innerHTML + `<div data-folder="${folder}" class="card">
                        <img src="/songs/${folder}/cover.jpg" alt="img">
                        <div class="play"><img src="./ImgFolder/play.svg" alt="play"></div>
                        <h2 class="invert">${response.title}</h2>
                        <p class="invert">${response.description}</p>
                    </div>`
        }
    }

    //Load playlis whenever we clicked 
    Array.from(document.getElementsByClassName("card")).forEach(e => {
        e.addEventListener("click", async item => {
            songs = await getSongs(`songs/${item.currentTarget.dataset.folder}`)
        })
    })
    return songs;
}

async function main() {
    //get the list of all song
    await getSongs("songs/a");
    playMusic(songs[0], true)

    //Display all the images on the page
    displayAlbums();

    //Attach an event Listner to each button play prevous & next
    playBtn.addEventListener("click", () => {
        if (currSong.paused) {
            currSong.play()
            playBtn.src = "./imgFolder/pause.svg"
        } else {
            currSong.pause();
            playBtn.src = "./imgFolder/play.svg"
        }
    })
    //listen for timeUpdate Event
    currSong.addEventListener("timeupdate", () => {
        // console.log(currSong.currentTime, currSong.duration);
        document.querySelector(".songTime").innerHTML = `${secondsToMMSS(currSong.currentTime)}/${secondsToMMSS(currSong.duration)}`
        //the circle move according to the time
        //(currSong.currentTime / currSong.duration) * 100 = Calculates what percent of the song has played.
        //+ "%"	Converts it into a percentage value (for CSS positioning).
        document.querySelector(".circle").style.left = (currSong.currentTime / currSong.duration) * 100 + "%";
    })
    //Add an event litner to seekbar
    document.querySelector(".seekbar").addEventListener("click", (e) => {
        let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;
        document.querySelector(".circle").style.left = percent + "%"
        currSong.currentTime = ((currSong.duration) * percent) / 100
    })
    //Add an event listener for hamburger
    document.querySelector(".hamburger").addEventListener("click", () => {
        document.querySelector(".leftbox").style.left = 0;
    })
    document.querySelector(".close").addEventListener("click", () => {
        document.querySelector(".leftbox").style.left = "-120%";
    })

    //Add event listner on prevoius and next

    previous.addEventListener("click", () => {
        currSong.pause();
        // Find the index of the current song in the songs array
        // Get the current song's file name from its full source URL
        let index = songs.indexOf(currSong.src.split("/").slice(-1)[0]);
        // Check if there is a previous song
        if ((index - 1) >= 0) {
            // Play the previous song
            playMusic(songs[index - 1])
        }
    })
    next.addEventListener("click", () => {
        currSong.pause();
        let index = songs.indexOf(currSong.src.split("/").slice(-1)[0])
        if ((index + 1) < songs.length) {
            playMusic(songs[index + 1])
        }
    })

    //Add event listner on volume 
    document.querySelector(".range").getElementsByTagName("input")[0].addEventListener("input", (e) => {
        currSong.volume = parseInt(e.target.value) / 100;

    })

    //Add event listner to mute the trak 
    document.querySelector(".volume>img").addEventListener("click", e => {
        if (e.target.src.includes("volume.svg")) {
            e.target.src = e.target.src.replace("volume.svg", "mute.svg")
            currSong.volume = 0;
            document.querySelector(".range").getElementsByTagName("input")[0].value = 0;
        } else {
            e.target.src = e.target.src.replace("mute.svg", "volume.svg")
            currSong.volume = .30;
            document.querySelector(".range").getElementsByTagName("input")[0].value = 30;
        }
    })
}
main();