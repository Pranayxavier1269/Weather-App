const userTab=document.querySelector("[data-userWeather]");
const searchTab=document.querySelector("[data-searchWeather]");
const userContainer=document.querySelector(".weather-details");
const grantAccessContainer=document.querySelector(".grant-access-container");
const searchForm=document.querySelector("[data-searchForm]");
const loadingScreen=document.querySelector(".loading-screen");  
const userInfoContainer=document.querySelector(".user-info-container");




//API KEY from open-weather-m ap.org
let API_KEY = "484c36e565d4dd82e09554935e68d1cc";


//initializing variables

let oldTab=userTab;
oldTab.classList.add("current-tab");


//switch tabs on click'
function switchTab(newTab){

    //changing the current tab
    if(newTab!=oldTab){
        oldTab.classList.remove("current-tab");
        oldTab=newTab;
        oldTab.classList.add("current-tab");
    }

    //tabs visibility when switching tabs
    //if search form is not active, then add active class to search form, 
    // remove active class from user info container, grant access container and loading screen
    if(!searchForm.classList.contains("active")){

        searchForm.classList.add("active");
        userInfoContainer.classList.remove("active");
        grantAccessContainer.classList.remove("active");
        loadingScreen.classList.remove("active");
    }

    else{
        searchForm.classList.remove("active");
        userInfoContainer.classList.remove("active");
        grantAccessContainer.classList.remove("active");
        loadingScreen.classList.remove("active");

        getFromSessionStorage();
    }
}

userTab.addEventListener("click",()=>{
    //pass clicked tab to input parameter
    switchTab(userTab);
});


searchTab.addEventListener("click",()=>{
    //pass clicked tab to input parameter
    switchTab(searchTab);
});


//check if user has already granted access to location
function getFromSessionStorage(){
    const localCoordinates=sessionStorage.getItem("user-coordinates");
    if(!localCoordinates){
        //if not, then get location access
        grantAccessContainer.classList.add("active");
    }
    else{
        const coordinates=JSON.parse(localCoordinates);
        fetchUserWeatherInfo(coordinates);
    }

}

async function fetchUserWeatherInfo(coordinates){
    const {lat,lon}=coordinates;
    //make grant access container inactive
    grantAccessContainer.classList.remove("active");

    //make loading screen active
    loadingScreen.classList.add("active");

    try{
        const result=await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`);
        const data=await result.json();
        
        //when we get the data, then remove the loading screen
        loadingScreen.classList.remove("active");
        userInfoContainer.classList.add("active");  

        //render the weather info in UI
        renderWeatherInfo(data);
    }
    catch(error){
        loadingScreen.classList.remove("active");
        console.log("Error ->", error);
    }

    
}

//Showing the weather info in UI
function renderWeatherInfo(weatherData){
    //firstly we have to fetch the elements from UI
    const cityName=document.querySelector("[data-cityName]");
    const countryIcon=document.querySelector("[data-countryIcon]");
    const weatherDescription=document.querySelector("[data-weatherDescription]");
    const weatherIcon=document.querySelector("[data-weatherIcon]");
    const temperature=document.querySelector("[data-temperature]");
    const windSpeed=document.querySelector("[data-windSpeed]");
    const humidity=document.querySelector("[data-humidity]");
    const clouds=document.querySelector("[data-clouds]");

    //fetch values from api and render in UI
    cityName.innerText= weatherData?.name;
    countryIcon.src= `https://flagsapi.com/${weatherData?.sys?.country}/flat/64.png`;
    weatherDescription.innerText=weatherData?.weather[0]?.description;
    weatherIcon.src= `http://openweathermap.org/img/wn/${weatherData?.weather[0]?.icon}.png`;
    temperature.innerText= `${weatherData?.main?.temp.toFixed(2)} °C`;
    windSpeed.innerText= `${weatherData?.wind?.speed} m/s`;
    humidity.innerText= `${weatherData?.main?.humidity}%`;
    clouds.innerText= `${weatherData?.clouds?.all}%`;
}


//for the current location  
const grantAccessButton=document.querySelector("[data-grantAccess]");

function geoLocation(){
    if(navigator.geolocation){
        navigator.geolocation.getCurrentPosition(showPosition);
    }
    else{
        alert("Geolocation is not supported by this browser.");
    }
}

function showPosition(position){
    const userCoordinates={
        lat:position.coords.latitude,
        lon:position.coords.longitude
    }

    sessionStorage.setItem("user-coordinates",JSON.stringify(userCoordinates));
    fetchUserWeatherInfo(userCoordinates);
}

grantAccessButton.addEventListener("click",geoLocation);


//for search weather api call

const searchInput=document.querySelector("[data-searchInput]");
const searchButton=document.querySelector("[data-searchButton]");

searchForm.addEventListener("submit",(e)=>{
    e.preventDefault();

    let cityName=searchInput.value;

    if(cityName.length===""){
        return;
    }
    else{
        fetchSearchWeatherInfo(cityName);
    }
});


async function fetchSearchWeatherInfo(cityName){
    loadingScreen.classList.add("active");
    userInfoContainer.classList.remove("active"); 
    grantAccessContainer.classList.remove("active");
    try{
        const result=await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${cityName}&appid=${API_KEY}&units=metric`);
        const data=await result.json();

        loadingScreen.classList.remove("active");
        userInfoContainer.classList.add("active");

        renderWeatherInfo(data);
    }
    catch(error){
        loadingScreen.classList.remove("active");
        console.log("Error ->", error);
    }
}
