from datetime import datetime, timedelta, timezone

import jwt

from conftest import register
from app.security import ALGORITHM, JWT_ISSUER, SECRET_KEY, decode_access_token


def test_register_normalizes_email_and_never_returns_password_hash(client):
    response = register(client, email="  PERSON@Example.com  ")
    assert response.status_code == 201
    assert response.json()["email"] == "person@example.com"
    assert "hashed_password" not in response.json()


def test_duplicate_registration_returns_conflict(client, registered_user):
    response = register(client, email=registered_user["email"])
    assert response.status_code == 409


def test_invalid_login_is_rejected(client, registered_user):
    response = client.post("/login", json={
        "email": registered_user["email"],
        "password": "wrong-password",
    })
    assert response.status_code == 401


def test_me_requires_and_accepts_valid_token(client, registered_user, auth_headers):
    assert client.get("/me").status_code == 401
    response = client.get("/me", headers=auth_headers)
    assert response.status_code == 200
    assert response.json()["email"] == registered_user["email"]


def test_user_can_update_profile_name(client, auth_headers):
    response = client.patch('/me', json={'full_name': 'New Display Name'}, headers=auth_headers)
    assert response.status_code == 200
    assert response.json()['full_name'] == 'New Display Name'


def test_portfolio_crud_and_owner_boundary(client, auth_headers):
    created = client.post(
        "/portfolios",
        json={"title": "My Portfolio", "bio": "A short introduction"},
        headers=auth_headers,
    )
    assert created.status_code == 201
    portfolio_id = created.json()["id"]
    assert created.json()["slug"] == "my-portfolio"

    assert client.get("/portfolios", headers=auth_headers).json()[0]["id"] == portfolio_id
    updated = client.put(
        f"/portfolios/{portfolio_id}",
        json={"title": "Updated Portfolio"},
        headers=auth_headers,
    )
    assert updated.status_code == 200
    assert updated.json()["title"] == "Updated Portfolio"

    publish = client.patch(
        f"/portfolios/{portfolio_id}/publish",
        json={"is_published": True},
        headers=auth_headers,
    )
    assert publish.status_code == 200
    assert publish.json()["is_published"] is True

    client.delete(f"/portfolios/{portfolio_id}", headers=auth_headers)
    assert client.get(f"/portfolios/{portfolio_id}", headers=auth_headers).status_code == 404


def test_portfolio_endpoints_require_authentication(client):
    response = client.get("/portfolios")
    assert response.status_code == 401


def test_public_portfolio_only_returns_published_items(client, auth_headers):
    created = client.post('/portfolios', json={'title': 'Visible Portfolio'}, headers=auth_headers)
    slug = created.json()['slug']
    assert client.get(f'/p/{slug}').status_code == 404
    portfolio_id = created.json()['id']
    client.post(f'/portfolios/{portfolio_id}/projects', json={'title': 'Public Project'}, headers=auth_headers)
    client.post(f'/portfolios/{portfolio_id}/skills', json={'name': 'Python'}, headers=auth_headers)
    client.post(f'/portfolios/{portfolio_id}/experiences', json={'company': 'Studio', 'role': 'Designer', 'start_date': '2024-01-01'}, headers=auth_headers)
    client.post(f'/portfolios/{portfolio_id}/education', json={'institution': 'College', 'degree': 'BSc'}, headers=auth_headers)
    client.post(f'/portfolios/{portfolio_id}/social-links', json={'platform': 'github', 'url': 'https://github.com/person'}, headers=auth_headers)
    template = client.get('/templates').json()[0]
    client.post(f'/portfolios/{portfolio_id}/template', json={'template_id': template['id']}, headers=auth_headers)

    client.patch(
        f"/portfolios/{portfolio_id}/publish",
        json={'is_published': True},
        headers=auth_headers,
    )
    response = client.get(f'/p/{slug}')
    assert response.status_code == 200
    assert response.json()['title'] == 'Visible Portfolio'
    assert 'email' not in response.json()
    assert response.json()['view_count'] == 1
    assert response.json()['template_slug'] == template['slug']
    assert [project['title'] for project in response.json()['projects']] == ['Public Project']
    assert response.json()['skills'][0]['name'] == 'Python'
    assert response.json()['experiences'][0]['company'] == 'Studio'
    assert response.json()['education'][0]['institution'] == 'College'
    assert response.json()['social_links'][0]['platform'] == 'github'
    assert client.get(f"/portfolios/{portfolio_id}/analytics", headers=auth_headers).json()['view_count'] == 1


def test_slug_check_validates_and_reports_availability(client, auth_headers):
    portfolio = client.post('/portfolios', json={'title': 'Check My Slug'}, headers=auth_headers).json()
    response = client.post(
        f"/portfolios/{portfolio['id']}/check-slug",
        json={'slug': 'free-slug'}, headers=auth_headers,
    )
    assert response.status_code == 200
    assert response.json()['available'] is True
    invalid = client.post(
        f"/portfolios/{portfolio['id']}/check-slug",
        json={'slug': 'not a slug'}, headers=auth_headers,
    )
    assert invalid.status_code == 422


def test_projects_and_skills_are_owned_and_crud_works(client, auth_headers):
    portfolio = client.post('/portfolios', json={'title': 'Content Portfolio'}, headers=auth_headers).json()
    project = client.post(
        f"/portfolios/{portfolio['id']}/projects",
        json={'title': 'First Project', 'project_url': 'https://example.com'},
        headers=auth_headers,
    )
    assert project.status_code == 201
    assert project.json()['slug'] == 'first-project'
    assert client.get(f"/portfolios/{portfolio['id']}/projects", headers=auth_headers).status_code == 200
    assert client.delete(
        f"/portfolios/{portfolio['id']}/projects/{project.json()['id']}", headers=auth_headers
    ).status_code == 204

    skill = client.post(
        f"/portfolios/{portfolio['id']}/skills",
        json={'name': 'Python', 'proficiency': 80},
        headers=auth_headers,
    )
    assert skill.status_code == 201
    assert skill.json()['proficiency'] == 80
    assert client.put(
        f"/portfolios/{portfolio['id']}/skills/{skill.json()['id']}",
        json={'name': 'Python 3'}, headers=auth_headers,
    ).json()['name'] == 'Python 3'


def test_template_catalog_and_assignment(client, auth_headers):
    portfolio = client.post('/portfolios', json={'title': 'Templated Portfolio'}, headers=auth_headers).json()
    catalog = client.get('/templates')
    assert catalog.status_code == 200
    assert len(catalog.json()) == 3
    selection = client.post(
        f"/portfolios/{portfolio['id']}/template",
        json={'template_id': catalog.json()[0]['id']},
        headers=auth_headers,
    )
    assert selection.status_code == 200


def test_experience_education_and_social_link_crud(client, auth_headers):
    portfolio = client.post('/portfolios', json={'title': 'Resume Portfolio'}, headers=auth_headers).json()
    prefix = f"/portfolios/{portfolio['id']}"
    experience = client.post(
        f'{prefix}/experiences',
        json={'company': 'Example Co', 'role': 'Engineer', 'is_current': True},
        headers=auth_headers,
    )
    assert experience.status_code == 201
    assert client.get(f'{prefix}/experiences', headers=auth_headers).json()[0]['company'] == 'Example Co'

    education = client.post(
        f'{prefix}/education',
        json={'institution': 'Example University', 'degree': 'BSc'},
        headers=auth_headers,
    )
    assert education.status_code == 201
    assert client.put(
        f"{prefix}/education/{education.json()['id']}",
        json={'degree': 'MSc'}, headers=auth_headers,
    ).json()['degree'] == 'MSc'

    social = client.post(
        f'{prefix}/social-links',
        json={'platform': 'github', 'url': 'https://github.com/person'},
        headers=auth_headers,
    )
    assert social.status_code == 201
    assert client.delete(
        f"{prefix}/social-links/{social.json()['id']}", headers=auth_headers,
    ).status_code == 204


def test_another_user_cannot_read_portfolio_content(client, auth_headers):
    portfolio = client.post('/portfolios', json={'title': 'Private Work'}, headers=auth_headers).json()
    other = register(client, email='other@example.com')
    login = client.post('/login', json={
        'email': other.json()['email'], 'password': 'SecurePass123',
    })
    other_headers = {'Authorization': f"Bearer {login.json()['access_token']}"}
    assert client.get(f"/portfolios/{portfolio['id']}/projects", headers=other_headers).status_code == 404


def test_expired_jwt_is_rejected():
    token = jwt.encode(
        {
            'sub': '1',
            'iss': JWT_ISSUER,
            'exp': datetime.now(timezone.utc) - timedelta(minutes=1),
        },
        SECRET_KEY,
        algorithm=ALGORITHM,
    )
    assert decode_access_token(token) is None
