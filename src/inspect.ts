import * as core from "@actions/core"
import * as exec from "@actions/exec"

type InspectOptions = {
	deploymentUrl: string
	cwd: string
	token: string
	orgId: string
	projectId: string
}

export async function inspect(options: InspectOptions) {
	const { deploymentUrl, cwd, token, orgId, projectId } = options

	const args: string[] = [
		"inspect",
		"--token",
		token,
		"--scope",
		orgId,
		"--wait",
		deploymentUrl,
	]

	core.exportVariable("VERCEL_ORG_ID", orgId)
	core.exportVariable("VERCEL_PROJECT_ID", projectId)

	let stdout = ""
	let stderr = ""

	await exec.exec("node_modules/.bin/vercel", args, {
		cwd,
		listeners: {
			stdout(data) {
				stdout += data.toString()
			},
			stderr(data) {
				stderr += data.toString()
			},
		},
	})

	core.setOutput("deployment-url", deploymentUrl)
	core.setOutput("inspect-url", deploymentUrl)

	const ready = stderr.includes("● Ready")
	if (!ready) {
		throw new Error("Deployment was not successful")
	}
}
