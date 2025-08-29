const userTab=document.querySelector("[data-userWeather]");
const searchTab=document.querySelector("[data-searchWeather]");
const userContainer=document.querySelector(".weather-details");
const searchForm=document.querySelector("[data-searchForm]");
const loadingScreen=document.querySelector(".loading-screen");
const userInfoContainer=document.querySelector(".user-info-container");
const grantAccessContainer=document.querySelector(".grant-access-container");
const searchInput=document.querySelector("[data-searchInput]");
const searchButton=document.querySelector("[data-searchButton]");
const errorFound=document.querySelector(".error-found");

//initializing variables
let oldTab=userTab;
oldTab.classList.add("current-tab");
grantAccessContainer.classList.add("active");
//api key from open-weather-map.org
let API_KEY="484c36e565d4dd82e09554935e68d1cc";

function switchTab(newTab){

    if(newTab!==oldTab){
        oldTab.classList.remove("current-tab");
        oldTab=newTab;
        oldTab.classList.add("current-tab");

        if(!searchForm.classList.contains("active")){
            userInfoContainer.classList.remove("active");
            grantAccessContainer.classList.remove("active");
            errorFound.classList.remove("active");
            searchForm.classList.add("active");
        }
    
        else{
            searchForm.classList.remove("active");
            userInfoContainer.classList.remove("active");
            errorFound.classList.remove("active");
            getFromSessionStorage();  //storing the location data
        }
    }
}

userTab.addEventListener("click",()=> {
    switchTab(userTab);
});

searchTab.addEventListener("click",()=> {
    switchTab(searchTab);
});

function getFromSessionStorage(){
    const localCoordinates=sessionStorage.getItem("user-coordinates");

    if(!localCoordinates){
        grantAccessContainer.classList.add("active");
    }
    else{
        const coordinates=JSON.parse(localCoordinates);
        fetchUserWeatherInfo(coordinates);
    }
}

async function fetchUserWeatherInfo(coordinates){
    const {lat,lon}=coordinates;

    grantAccessContainer.classList.remove("active");
    errorFound.classList.remove("active");
    loadingScreen.classList.add("active");
    try{
        const response= await fetch (
            `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
        );
        const data=await response.json();

        loadingScreen.classList.remove("active");
        userInfoContainer.classList.add("active");
        errorFound.classList.remove("active");

        renderWeatherInfo(data);
    }
    catch(error){
        console.log("Error: ->" ,error);
        loadingScreen.classList.remove("active");
    }
}

function renderWeatherInfo(weatherData){
    const cityName=document.querySelector("[data-cityName]");
    const countryIcon=document.querySelector("[data-countryIcon]");
    const weatherDescription=document.querySelector("[data-weatherDescription]");
    const weatherIcon=document.querySelector("[data-weatherIcon]");
    const temperature=document.querySelector("[data-temperature]");
    const windSpeed=document.querySelector("[data-windSpeed]");
    const humidity=document.querySelector("[data-humidity]");
    const clouds=document.querySelector("[data-clouds]");

    cityName.innerText=weatherData?.name;
    countryIcon.src=`https://flagsapi.com/${weatherData?.sys?.country}/flat/64.png`;
    weatherDescription.innerText=weatherData?.weather[0]?.description;
    weatherIcon.src= `http://openweathermap.org/img/wn/${weatherData?.weather[0]?.icon}.png`;
    temperature.innerText=`${weatherData?.main?.temp.toFixed(2)} °C`;
    windSpeed.innerText=`${weatherData?.wind?.speed} m/s`;
    humidity.innerText=`${weatherData?.main?.humidity}%`;
    clouds.innerText=`${weatherData?.clouds?.all}%`;
}

//for currentLocation
function geoLocation(){
    if(navigator.geolocation){
        navigator.geolocation.getCurrentPosition(showPosition);
    }
    else{
        alert("geolocation is not supported by browser");
    }
}

function showPosition(position){
    const userCoordinates={
        lat:position.coords.latitude,
        lon:position.coords.longitude,
    }

    sessionStorage.setItem("user-coordinates", JSON.stringify(userCoordinates));
    fetchUserWeatherInfo(userCoordinates);
}
const grantAccessButton=document.querySelector("[data-grantAccess]");
grantAccessButton.addEventListener("click",geoLocation);

//search button

searchForm.addEventListener("submit", (e)=>{
    e.preventDefault();

    let cityName=searchInput.value;
    if(cityName===""){
        return;
    }
        
    else{
        fetchSearchWeatherInfo(cityName);
    }

    console.log("Form is submitted");
    searchInput.value="";
    console.log("Value cleared");
    
})

async function fetchSearchWeatherInfo(city){
    loadingScreen.classList.add("active");
    userInfoContainer.classList.remove("active");
    grantAccessContainer.classList.remove("active");
    errorFound.classList.remove("active");

    try{
        const response=await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`);
        const data = await response.json();

        loadingScreen.classList.remove("active");
        errorFound.classList.remove("active");

        userInfoContainer.classList.add("active");

        renderWeatherInfo(data);
    }
    catch(error){
        loadingScreen.classList.remove("active");
        console.log("Error -> ", error);
        errorFound.classList.add("active");
        userInfoContainer.classList.remove("active");
    }  
}


