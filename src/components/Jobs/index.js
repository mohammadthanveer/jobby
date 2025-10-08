import {Component} from 'react'

import Loader from 'react-loader-spinner'

import Cookies from 'js-cookie'

import {BsSearch} from 'react-icons/bs'

import Header from '../Header'

import JobCard from '../JobCard'

import './index.css'

const employmentTypesList = [
  {
    label: 'Full Time',
    employmentTypeId: 'FULLTIME',
  },
  {
    label: 'Part Time',
    employmentTypeId: 'PARTTIME',
  },
  {
    label: 'Freelance',
    employmentTypeId: 'FREELANCE',
  },
  {
    label: 'Internship',
    employmentTypeId: 'INTERNSHIP',
  },
]

const salaryRangesList = [
  {
    salaryRangeId: '1000000',
    label: '10 LPA and above',
  },
  {
    salaryRangeId: '2000000',
    label: '20 LPA and above',
  },
  {
    salaryRangeId: '3000000',
    label: '30 LPA and above',
  },
  {
    salaryRangeId: '4000000',
    label: '40 LPA and above',
  },
]

const apiStatusConstants = {
  initial: 'INITIAL',
  success: 'SUCCESS',
  failure: 'FAILURE',
  inProgress: 'IN_PROGRESS',
}

class Jobs extends Component {
  state = {
    profileApiStatus: apiStatusConstants.initial,
    profileData: {},
    jobsList: [],
    activeCheckboxList: [],
    jobApiStatus: apiStatusConstants.initial,
    searchInput: '',
    activeSalary: '',
  }

  componentDidMount() {
    this.getProfileData()
    this.getJobsList()
  }

  renderJobSuccessView = () => {
    const {jobsList} = this.state
    return (
      <>
        {jobsList.length === 0 ? (
          this.renderNoJobsView()
        ) : (
          <ul className="jobs-list">
            {jobsList.map(eachItem => (
              <JobCard key={eachItem.id} jobDetails={eachItem} />
            ))}
          </ul>
        )}
      </>
    )
  }

  onRetryJobs = () => {
    this.getJobsList()
  }

  renderJobsFailureView = () => (
    <div className="no-jobs-container">
      <img
        src="https://assets.ccbp.in/frontend/react-js/failure-img.png"
        alt="failure view"
        className="no-jobs"
      />
      <h1 className="no-job-heading">Oops! Something Went Wrong</h1>
      <p className="no-job-paragraph">
        We cannot seem to find the page you are looking for.
      </p>
      <button
        className="failure-button"
        type="button"
        onClick={this.onRetryJobs}
      >
        Retry
      </button>
    </div>
  )

  renderNoJobsView = () => (
    <div className="no-jobs-container">
      <img
        src="https://assets.ccbp.in/frontend/react-js/no-jobs-img.png"
        alt="no jobs"
        className="no-jobs"
      />
      <h1 className="no-job-heading">No Jobs Found</h1>
      <p className="no-job-paragraph">
        We could not find any jobs. Try other filters.
      </p>
    </div>
  )

  renderJobsAllViews = () => {
    const {jobApiStatus} = this.state
    switch (jobApiStatus) {
      case apiStatusConstants.success:
        return this.renderJobSuccessView()
      case apiStatusConstants.failure:
        return this.renderJobsFailureView()
      case apiStatusConstants.inProgress:
        return this.renderLoadingView()
      default:
        return null
    }
  }

  getJobsList = async () => {
    const {activeSalary, activeCheckboxList, searchInput} = this.state
    const checkboxList = activeCheckboxList.join(',')
    console.log(checkboxList)
    this.setState({jobApiStatus: apiStatusConstants.inProgress})
    const jwtToken = Cookies.get('jwt_token')
    const apiUrl = `https://apis.ccbp.in/jobs?employment_type=${checkboxList}&minimum_package=${activeSalary}&search=${searchInput}`
    const options = {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${jwtToken}`,
      },
    }
    const response = await fetch(apiUrl, options)
    if (response.ok) {
      const data = await response.json()
      const updatedData = data.jobs.map(eachJob => ({
        id: eachJob.id,
        location: eachJob.location,
        companyLogoUrl: eachJob.company_logo_url,
        rating: eachJob.rating,
        packagePerAnnum: eachJob.package_per_annum,
        employmentType: eachJob.employment_type,
        jobDescription: eachJob.job_description,
        title: eachJob.title,
      }))
      this.setState({
        jobsList: updatedData,
        jobApiStatus: apiStatusConstants.success,
      })
    } else {
      this.setState({jobApiStatus: apiStatusConstants.failure})
    }
  }

  renderLoadingView = () => (
    <div className="loader-container" data-testid="loader">
      <Loader type="ThreeDots" color="#ffffff" height="50" width="50" />
    </div>
  )

  renderProfileSuccessView = () => {
    const {profileData} = this.state
    const {name, profileImageUrl, shortBio} = profileData
    return (
      <div className="profile-container">
        <img src={profileImageUrl} alt="profile" className="profile" />
        <h1 className="profile-heading ">{name}</h1>
        <p className="profile-bio">{shortBio}</p>
      </div>
    )
  }

  onRetryProfile = () => {
    this.getProfileData()
  }

  renderProfileFailureView = () => (
    <div className="error-view-container">
      <button
        className="failure-button"
        type="button"
        onClick={this.onRetryProfile}
      >
        Retry
      </button>
    </div>
  )

  getProfileData = async () => {
    this.setState({profileApiStatus: apiStatusConstants.inProgress})
    const jwtToken = Cookies.get('jwt_token')
    const apiUrl = 'https://apis.ccbp.in/profile'

    const options = {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${jwtToken}`,
      },
    }
    const response = await fetch(apiUrl, options)
    const data = await response.json()
    if (response.ok) {
      const profilesData = {
        name: data.profile_details.name,
        profileImageUrl: data.profile_details.profile_image_url,
        shortBio: data.profile_details.short_bio,
      }
      this.setState({
        profileApiStatus: apiStatusConstants.success,
        profileData: profilesData,
      })
    } else {
      this.setState({profileApiStatus: apiStatusConstants.failure})
    }
  }

  renderProfileAllViews = () => {
    const {profileApiStatus} = this.state
    switch (profileApiStatus) {
      case apiStatusConstants.success:
        return this.renderProfileSuccessView()
      case apiStatusConstants.failure:
        return this.renderProfileFailureView()
      case apiStatusConstants.inProgress:
        return this.renderLoadingView()
      default:
        return null
    }
  }

  onClickCheckBox = event => {
    const {activeCheckboxList} = this.state
    if (activeCheckboxList.includes(event.target.id)) {
      const updatedList = activeCheckboxList.filter(
        eachBox => eachBox !== event.target.id,
      )
      this.setState({activeCheckboxList: updatedList}, this.getJobsList)
    } else {
      this.setState(
        prevState => ({
          activeCheckboxList: [
            ...prevState.activeCheckboxList,
            event.target.id,
          ],
        }),
        this.getJobsList,
      )
    }
  }

  getCheckBoxesView = () => (
    <ul className="type-list">
      {employmentTypesList.map(eachType => (
        <li className="list-item-type" key={eachType.employmentTypeId}>
          <input
            type="checkbox"
            className="checkbox"
            id={eachType.employmentTypeId}
            onChange={this.onClickCheckBox}
          />
          <label className="label" htmlFor={eachType.employmentTypeId}>
            {eachType.label}
          </label>
        </li>
      ))}
    </ul>
  )

  onSelectSalaryRange = event => {
    this.setState({activeSalary: event.target.id}, this.getJobsList)
  }

  getRadioBoxesView = () => (
    <ul className="type-list">
      {salaryRangesList.map(eachSalary => (
        <li className="list-item-type" key={eachSalary.salaryRangeId}>
          <input
            type="radio"
            name="option"
            className="checkbox"
            id={eachSalary.salaryRangeId}
            onChange={this.onSelectSalaryRange}
          />
          <label className="label" htmlFor={eachSalary.salaryRangeId}>
            {eachSalary.label}
          </label>
        </li>
      ))}
    </ul>
  )

  onChangeSearchInput = event => {
    this.setState({searchInput: event.target.value})
  }

  onEnterSearchInput = event => {
    if (event.key === 'Enter') {
      this.getJobsList()
    }
  }

  onSubmitSearchInput = () => {
    this.getJobsList()
  }

  render() {
    const {searchInput} = this.state
    return (
      <div className="job-container">
        <Header />
        <div className="inner-container">
          <div className="job-left">
            <>
              {this.renderProfileAllViews()}
              <div className="type-container">
                <h1 className="type-heading">Type Of Employment</h1>
                {this.getCheckBoxesView()}
              </div>

              <div className="type-container">
                <h1 className="type-heading">Salary Range</h1>
                {this.getRadioBoxesView()}
              </div>
            </>
          </div>
          <div className="job-right ">
            <div className="search-container">
              <input
                type="search"
                placeholder="Search"
                className="search"
                value={searchInput}
                onKeyDown={this.onEnterSearchInput}
                onChange={this.onChangeSearchInput}
              />
              <button
                className="search-button"
                type="button"
                data-testid="searchButton"
                onClick={this.onSubmitSearchInput}
              >
                <BsSearch className="search-icon" />
              </button>
            </div>
            {this.renderJobsAllViews()}
          </div>
        </div>
      </div>
    )
  }
}
export default Jobs
