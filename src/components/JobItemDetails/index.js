import {Component} from 'react'

import Loader from 'react-loader-spinner'

import {AiFillStar} from 'react-icons/ai'

import {MdLocationOn} from 'react-icons/md'

import {BsBriefcaseFill} from 'react-icons/bs'
import {BiLinkExternal} from 'react-icons/bi'
import Cookies from 'js-cookie'

import SimilarItem from '../SimilarItem'

import Header from '../Header'

import './index.css'

const apiStatusConstants = {
  initial: 'INITIAL',
  success: 'SUCCESS',
  failure: 'FAILURE',
  inProgress: 'IN_PROGRESS',
}

class JobItemDetails extends Component {
  state = {jobData: {}, apiStatus: apiStatusConstants.initial, similarItem: []}

  componentDidMount() {
    this.getJobDetails()
  }

  onRetry = () => {
    this.getJobDetails()
  }

  getJobDetails = async () => {
    this.setState({apiStatus: apiStatusConstants.inProgress})
    const jwtToken = Cookies.get('jwt_token')
    const {match} = this.props
    const {params} = match
    const {id} = params
    const apiUrl = `https://apis.ccbp.in/jobs/${id}`
    const options = {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${jwtToken}`,
      },
    }
    const response = await fetch(apiUrl, options)
    if (response.ok) {
      const data = await response.json()
      const jobDetails = data.job_details
      const updatedData = {
        companyLogoUrl: jobDetails.company_logo_url,
        companyWebsiteUrl: jobDetails.company_website_url,
        employmentType: jobDetails.employment_type,
        id: jobDetails.id,
        jobDescription: jobDetails.job_description,
        description: jobDetails.life_at_company.description,
        imageUrl: jobDetails.life_at_company.image_url,
        location: jobDetails.location,
        rating: jobDetails.rating,
        title: jobDetails.title,
        packagePerAnnum: jobDetails.package_per_annum,
        skills: jobDetails.skills.map(eachSkill => ({
          name: eachSkill.name,
          imageUrl: eachSkill.image_url,
        })),
      }
      const similarData = data.similar_jobs.map(eachItem => ({
        companyLogoUrl: eachItem.company_logo_url,
        employmentType: eachItem.employment_type,
        id: eachItem.id,
        jobDescription: eachItem.job_description,
        location: eachItem.location,
        rating: eachItem.rating,
        title: eachItem.title,
      }))

      this.setState({
        similarItem: similarData,
        jobData: updatedData,
        apiStatus: apiStatusConstants.success,
      })
    } else {
      this.setState({apiStatus: apiStatusConstants.failure})
    }
  }

  renderLoadingView = () => (
    <div className="loader-container" data-testid="loader">
      <Loader type="ThreeDots" color="#ffffff" height="50" width="50" />
    </div>
  )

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
      <button className="failure-button" type="button" onClick={this.onRetry}>
        Retry
      </button>
    </div>
  )

  renderSuccessView = () => {
    const {jobData, similarItem} = this.state
    const {
      companyLogoUrl,
      companyWebsiteUrl,
      employmentType,
      jobDescription,
      description,
      imageUrl,
      location,
      rating,
      packagePerAnnum,
      skills,
      title,
    } = jobData

    return (
      <>
        <div className="card">
          <div className="first1">
            <div className="first">
              <img
                src={companyLogoUrl}
                alt="job details company logo"
                className="company-logo"
              />
              <div className="first-inner">
                <h1 className="title">{title}</h1>
                <div className="star-container">
                  <AiFillStar className="star" />
                  <p className="rating">{rating}</p>
                </div>
              </div>
            </div>
            <div className="second">
              <div className="second-inner">
                <div className="item-container">
                  <MdLocationOn className="icon" />
                  <p className="location">{location}</p>
                </div>
                <div className="item-container">
                  <BsBriefcaseFill className="icon" />
                  <p className="location">{employmentType}</p>
                </div>
              </div>
              <p className="package">{packagePerAnnum}</p>
            </div>
            <div className="third">
              <h1 className="description">Description</h1>

              <a href={companyWebsiteUrl} className="link">
                Visit <BiLinkExternal />
              </a>
            </div>
            <p className="description1">{jobDescription}</p>
            <div className="skill-container">
              <h1 className="description">Skills</h1>
              <ul className="skill-list">
                {skills.map(eachItem => (
                  <li className="skill-list-item" key={eachItem.name}>
                    <img
                      src={eachItem.imageUrl}
                      alt={eachItem.name}
                      className="company-logo"
                    />
                    <p className="description">{eachItem.name}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div className="third">
              <div className="life-at-company">
                <h1 className="description">Life at Company</h1>
                <p className="description1">{description}</p>
              </div>
              <img
                src={imageUrl}
                className="life-image"
                alt="life at company"
              />
            </div>
          </div>
        </div>
        <h1 className="description">Similar Jobs</h1>
        <ul className="similar-list">
          {similarItem.map(eachSimilar => (
            <SimilarItem key={eachSimilar.id} similarDetails={eachSimilar} />
          ))}
        </ul>
      </>
    )
  }

  renderAllViews = () => {
    const {apiStatus} = this.state
    switch (apiStatus) {
      case apiStatusConstants.success:
        return this.renderSuccessView()
      case apiStatusConstants.failure:
        return this.renderJobsFailureView()
      case apiStatusConstants.inProgress:
        return this.renderLoadingView()
      default:
        return null
    }
  }

  render() {
    return (
      <div className="container">
        <Header />
        {this.renderAllViews()}
      </div>
    )
  }
}
export default JobItemDetails
