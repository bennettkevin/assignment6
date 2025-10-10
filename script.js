"use strict";
let userName = "bennettkevin";
let apiUrl = "https://api.github.com/users/" + userName + "/repos?sort=created";

document.getElementById("username-form").addEventListener("submit", function (e) {
    e.preventDefault();
    searchRepos();
});

/**
 * This function will search for repositories of the given username from the form.
 */
function searchRepos(){
    let userInput = new FormData(document.getElementById("username-form"));
    
    userName = userInput.get("username");
    apiUrl = "https://api.github.com/users/" + userName + "/repos?sort=created";
    
    getRepos(apiUrl);
}

/**
 * This function will make a get request for the repos and calls populateRepoList in order to 
 * populate the repositories into the repositories section.
 * @param {string} gitUrl The url for the initial get request from the github api.
 */
function getRepos(gitUrl) {
    fetch(gitUrl)
        .then((response) => {
            if (!response.ok) {
                throw new Error("Network response was not ok");
            }
            return response.json();
        })
        .then((repoData) => {
            // Process the retrieved repo data
            populateRepoList(repoData);
        })
        .catch((error) => {
            console.error("Error:", error);
        });
}

/**
 * This is the function that will create and populate the repositories section.
 * It uses functions in order to populate items that require other get requests.
 * @param {object} repos JSON of repo data from the get request to the github api. 
 */
function populateRepoList(repos) {
    const reposContainer = document.querySelector("#repolist");
    reposContainer.replaceChildren();

    let repoCount = 0;

    for (let repo of repos) {
        if (repoCount < 20) {
            let repoInfo = document.createElement("section");
            repoInfo.classList.add("repo");

            let gitIcon = document.createElement("img");
            
            gitIcon.src = "images/github-brands-solid-full.svg";
            gitIcon.classList.add("icon");
            
            repoInfo.appendChild(gitIcon)

            let repoName = document.createElement("h2");
            repoName.classList.add("repo-name");
            
            let repoLink = document.createElement("a");
            repoLink.href = repo.html_url;
            repoLink.target = "_blank";
            repoLink.textContent = repo.name;
            
            repoName.appendChild(repoLink);
            repoInfo.appendChild(repoName);

            let repoDescription = document.createElement("p");
            if (repo.description !== null) {
                repoDescription.textContent = repo.description;
            }
            else {
                repoDescription.textContent = "No description";
            }
            repoInfo.appendChild(repoDescription);

            let repoCreated = document.createElement("p");
            // Format the date split returns an array of strings we are only interested in the date portion.
            let createdDate = repo.created_at.split("T")[0];
            repoCreated.textContent = "Created: " + createdDate;
            repoInfo.appendChild(repoCreated);

            let repoUpdated = document.createElement("p");
            let updatedDate = repo.updated_at.split("T")[0];
            repoUpdated.textContent = "Updated: " + updatedDate;
            repoInfo.appendChild(repoUpdated);


            // Populate and append the commit count. Not interested in a specific hash for a single commit.
            getCommitCount(repo.commits_url.replace("{/sha}", ""), repoInfo);

            // Populate and append the languages for this repo.
            getLanguages(repo.languages_url, repoInfo);

            let repoWatchers = document.createElement("p");
            repoWatchers.textContent = "Watchers: " + repo.watchers_count;
            repoInfo.appendChild(repoWatchers);

            reposContainer.appendChild(repoInfo);

            repoCount++;
        } 
        else {
            break;
        }
    }
}

/**
 * This function gets the commit data and adds the commit count to the specified repo in the container.
 * @param {string} commitsUrl The url to get commit data from the specified repo.
 * @param {object} repoContainer The container for the specified repository.
 */
function getCommitCount(commitsUrl, repoContainer) {
    let repoCommits = document.createElement("p");

    fetch(commitsUrl)
        .then((response) => {
            if (!response.ok) {
                throw new Error("Network response was not ok");
            }
            return response.json();
        })
        .then((commitData) => {
            repoCommits.textContent = "Commits: " + commitData.length;
            repoContainer.appendChild(repoCommits);
        })
        .catch((error) => {
            console.error("Error:", error);
        });
}

/**
 * This function gets the languages used in the specified github repo and 
 * populates the language list, while adding it to the container for the specified repo.
 * @param {string} languageUrl The url used in the get request for the language list.
 * @param {object} repoContainer The container for the specified repository.
 */
function getLanguages(languageUrl, repoContainer) {
    let repoLangauges = document.createElement("p");
    let languageContent = "Languages: "

    fetch(languageUrl)
        .then((response) => {
            if (!response.ok) {
                throw new Error("Network response was not ok.")
            }
            return response.json();
        })
        .then((data) => {
            let languages = Object.keys(data);
            
            for (let i = 0; i < languages.length; i++) {
                if (i === languages.length - 1) {
                    languageContent += languages[i];
                }
                else {
                    languageContent += languages[i] + ", ";
                }
            }
            
            repoLangauges.textContent = languageContent;
            repoContainer.appendChild(repoLangauges);
        })
}

let myRepos = getRepos(apiUrl);